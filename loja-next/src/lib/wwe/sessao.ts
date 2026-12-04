import jwt from 'jsonwebtoken';
import { pool } from '@/lib/db';

/*
 * Sessão da mesa WWE (/wwe).
 *
 *  - Mestre: entra com o mesmo usuário e senha do painel (ADMIN_USER / ADMIN_PASS).
 *  - Jogadores: uma conta por classe; a senha é gerada pelo mestre na própria mesa e só o hash
 *    fica no banco. Conta sem senha não entra.
 *
 * O cookie só diz quem é a pessoa. Toda ação confere no servidor de quem é a ficha.
 */

export const WWE_COOKIE = 'st_wwe';
const TTL_SEGUNDOS = 30 * 24 * 60 * 60;
const AUDIENCE = 'wwe';

export type Sessao = { papel: 'mestre' } | { papel: 'jogador'; usuario: string; fichaId: string };

function segredo(): string | null {
  const s = process.env.JWT_SECRET;
  return s && s.length >= 16 ? s : null;
}

export const sessaoConfigurada = () => segredo() !== null;

export function assinarMestre() {
  return jwt.sign({ papel: 'mestre' }, segredo()!, { expiresIn: TTL_SEGUNDOS, audience: AUDIENCE });
}

/** `versao` muda quando o mestre troca a senha: as sessões antigas daquela conta caem na hora. */
export function assinarJogador(usuario: string, versao: number) {
  return jwt.sign({ papel: 'jogador', usuario, versao }, segredo()!, { expiresIn: TTL_SEGUNDOS, audience: AUDIENCE });
}

export async function lerSessao(token: string | null | undefined): Promise<Sessao | null> {
  const s = segredo();
  if (!s || !token) return null;
  let dados: { papel?: string; usuario?: string; versao?: number };
  try {
    dados = jwt.verify(token, s, { audience: AUDIENCE }) as typeof dados;
  } catch {
    return null;
  }
  if (dados.papel === 'mestre') return { papel: 'mestre' };
  if (dados.papel !== 'jogador' || !dados.usuario || !pool) return null;
  const { rows } = await pool.query(
    'SELECT ficha_id FROM wwe_contas WHERE usuario = $1 AND versao = $2 AND senha_hash IS NOT NULL',
    [dados.usuario, dados.versao],
  );
  return rows[0] ? { papel: 'jogador', usuario: dados.usuario, fichaId: rows[0].ficha_id } : null;
}

export function cookieOptions(maxAge = TTL_SEGUNDOS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}
