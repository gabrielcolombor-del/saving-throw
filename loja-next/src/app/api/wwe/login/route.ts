import { NextResponse } from 'next/server';
import { adminConfigured, checkAdminCredentials } from '@/lib/auth';
import { pool } from '@/lib/db';
import { verifyPassword } from '@/lib/gm-auth';
import { clearFailures, clientIp, isBlocked, recordFailure } from '@/lib/rate-limit';
import { prepararMesa } from '@/lib/wwe/mesa';
import { assinarJogador, assinarMestre, cookieOptions, sessaoConfigurada, WWE_COOKIE } from '@/lib/wwe/sessao';

const LIMITE = { max: 5, windowMinutes: 15 };
const erro = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function POST(request: Request) {
  if (!sessaoConfigurada()) {
    console.error('Login da mesa WWE desativado: configure JWT_SECRET (mín. 16 caracteres).');
    return erro('Login da mesa não configurado no servidor.', 503);
  }
  const corpo = await request.json().catch(() => null);
  if (typeof corpo?.usuario !== 'string' || typeof corpo?.senha !== 'string') return erro('Requisição inválida.', 400);

  const digitado = corpo.usuario.trim();
  // O mestre usa a senha do painel, então divide com /admin o mesmo limite de tentativas.
  // Jogadores contam por conta: na mesa, todos saem pelo mesmo Wi-Fi (mesmo IP).
  const ehMestre = adminConfigured() && digitado === process.env.ADMIN_USER;
  const usuario = digitado.toLowerCase().slice(0, 60);
  const escopo = ehMestre ? 'admin' : 'wwe';
  const chave = ehMestre ? clientIp(request) : `${clientIp(request)}:${usuario}`;

  if (await isBlocked(escopo, chave, LIMITE)) {
    return erro('Muitas tentativas. Aguarde 15 minutos e tente de novo.', 429);
  }

  let token: string | null = null;
  try {
    await prepararMesa();
    if (ehMestre) {
      if (checkAdminCredentials(digitado, corpo.senha)) token = assinarMestre();
    } else {
      const { rows } = await pool!.query('SELECT senha_hash, versao FROM wwe_contas WHERE usuario = $1', [usuario]);
      if (rows[0] && verifyPassword(corpo.senha, rows[0].senha_hash).ok) token = assinarJogador(usuario, rows[0].versao);
    }
  } catch (e) {
    console.error('Mesa WWE, login:', (e as Error).message);
    return erro('Banco de dados indisponível no momento. Tente de novo em instantes.', 503);
  }

  if (!token) {
    await recordFailure(escopo, chave);
    return erro('Usuário ou senha incorretos.', 401);
  }
  await clearFailures(escopo, chave);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(WWE_COOKIE, token, cookieOptions());
  return res;
}
