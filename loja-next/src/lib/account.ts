import { pool } from '@/lib/db';
import { verifyGoogleCredential } from '@/lib/gm-auth';

/*
 * Conta única da Saving Throw: o mesmo login (Google ou e-mail) serve para a mesa de
 * Efeitos Sonoros e para o carrinho da loja. A sessão é o cookie httpOnly "st_gm"
 * (ver lib/gm-auth.ts) e a identidade vem sempre dele, nunca do navegador.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
export type UserRow = Record<string, any>;

let checked = false;
export async function ensureAccountTables() {
  if (!pool || checked) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(255) PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      name VARCHAR(255),
      avatar_url TEXT,
      password_hash TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ALTER TABLE users ADD COLUMN IF NOT EXISTS custom_ambients JSONB DEFAULT '[]'::jsonb;
    CREATE TABLE IF NOT EXISTS user_carts (
      user_id VARCHAR(255) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      items JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  checked = true;
}

/**
 * Valida o token do Google e devolve o usuário (cria se for novo).
 * Ordem de busca: mesmo ID do Google → mesmo e-mail (conta criada por e-mail/senha) → conta nova.
 * Lança erro se o token for inválido.
 */
export async function upsertGoogleUser(credential: string): Promise<UserRow> {
  if (!pool) throw new Error('Banco indisponível');
  const g = await verifyGoogleCredential(credential);
  const email = g.email!.toLowerCase().trim();
  const name = g.name || 'Mestre de RPG';
  const avatar = g.picture || '';

  let user: UserRow | undefined = (await pool.query('SELECT * FROM users WHERE id = $1', [g.sub])).rows[0];
  if (!user) user = (await pool.query('SELECT * FROM users WHERE email = $1', [email])).rows[0];

  if (user) {
    return (
      await pool.query(
        `UPDATE users SET name = COALESCE(NULLIF(name, ''), $2), avatar_url = $3 WHERE id = $1 RETURNING *`,
        [user.id, name, avatar],
      )
    ).rows[0];
  }
  return (
    await pool.query(`INSERT INTO users (id, email, name, avatar_url) VALUES ($1, $2, $3, $4) RETURNING *`, [
      g.sub,
      email,
      name,
      avatar,
    ])
  ).rows[0];
}

/* ---------- Carrinho salvo ---------- */

export type StoredCartItem = {
  key: string;
  id: string;
  name: string;
  option: string;
  price: number;
  image: string;
  qty: number;
};

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Aceita só o formato esperado e limita tamanhos (o corpo vem do navegador). */
export function sanitizeCart(input: unknown): StoredCartItem[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 100)
    .map((i: any) => ({
      key: str(i?.key, 300),
      id: str(i?.id, 200),
      name: str(i?.name, 200),
      option: str(i?.option, 200),
      price: Math.max(0, Math.min(100000, Number(i?.price) || 0)),
      image: str(i?.image, 1000),
      qty: Math.max(1, Math.min(99, Math.floor(Number(i?.qty) || 0))),
    }))
    .filter((i) => i.key && i.id && i.name);
}

export async function getCart(userId: string): Promise<StoredCartItem[]> {
  const row = (await pool!.query('SELECT items FROM user_carts WHERE user_id = $1', [userId])).rows[0];
  return sanitizeCart(row?.items);
}

export async function saveCart(userId: string, items: StoredCartItem[]) {
  await pool!.query(
    `INSERT INTO user_carts (user_id, items, updated_at) VALUES ($1, $2, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id) DO UPDATE SET items = EXCLUDED.items, updated_at = CURRENT_TIMESTAMP`,
    [userId, JSON.stringify(items)],
  );
}

export function publicAccount(u: UserRow) {
  return {
    id: u.id as string,
    email: u.email as string,
    name: (u.name as string) || 'Aventureiro',
    avatarUrl: (u.avatar_url as string) || '',
  };
}
