import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { GM_COOKIE, gmCookieOptions, readGmSession, sessionsConfigured, signGmSession } from '@/lib/gm-auth';
import { ensureAccountTables, getCart, publicAccount, sanitizeCart, saveCart, upsertGoogleUser } from '@/lib/account';

/*
 * Conta do cliente na loja (carrinho salvo). Usa a MESMA sessão da mesa de Efeitos Sonoros
 * (cookie st_gm): quem entra aqui já fica logado lá, e vice-versa.
 *
 *  GET  ?action=me         → usuário + carrinho salvo (401 se não estiver logado)
 *  POST ?action=google     → { credential } do botão do Google; cria a sessão
 *  POST ?action=save_cart  → { items } substitui o carrinho salvo
 *  POST ?action=logout
 */

const err = (message: string, status: number) => NextResponse.json({ error: message }, { status });

async function handle(request: Request) {
  if (!pool) return err('Banco de dados indisponível no momento.', 503);
  if (!sessionsConfigured()) {
    console.error('account: configure GM_SESSION_SECRET ou JWT_SECRET (16+ caracteres).');
    return err('Login não configurado no servidor.', 503);
  }

  const action = new URL(request.url).searchParams.get('action');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const body: Record<string, any> = request.method === 'POST' ? await request.json().catch(() => ({})) : {};

  try {
    await ensureAccountTables();

    if (action === 'google' && request.method === 'POST') {
      if (typeof body.credential !== 'string' || !body.credential) return err('Token do Google ausente.', 400);
      let user;
      try {
        user = await upsertGoogleUser(body.credential);
      } catch (e) {
        console.warn('account: token do Google recusado:', (e as Error).message);
        return err('Não foi possível validar o login com o Google.', 401);
      }
      const res = NextResponse.json({ success: true, user: publicAccount(user), cart: await getCart(user.id) });
      res.cookies.set(GM_COOKIE, signGmSession(user.id), gmCookieOptions());
      return res;
    }

    if (action === 'logout' && request.method === 'POST') {
      const res = NextResponse.json({ success: true });
      res.cookies.set(GM_COOKIE, '', gmCookieOptions(0));
      return res;
    }

    /* ---------- A partir daqui: só com sessão ---------- */
    const userId = readGmSession(request);
    if (!userId) return err('Não autenticado.', 401);

    if (action === 'me') {
      const user = (await pool.query('SELECT * FROM users WHERE id = $1', [userId])).rows[0];
      if (!user) return err('Conta não encontrada.', 401);
      return NextResponse.json({ success: true, user: publicAccount(user), cart: await getCart(userId) });
    }

    if (action === 'save_cart' && request.method === 'POST') {
      await saveCart(userId, sanitizeCart(body.items));
      return NextResponse.json({ success: true });
    }

    return err('Ação desconhecida.', 400);
  } catch (e) {
    console.error('Erro na API de conta:', (e as Error).message);
    return err('Erro ao acessar sua conta. Tente novamente.', 500);
  }
}

export const GET = handle;
export const POST = handle;
