"use client";

import { useSyncExternalStore } from 'react';
import { attachRemoteCart, detachRemoteCart, SESSION_EXPIRED_EVENT, type CartItem } from '@/lib/cart';

/*
 * Estado da conta no navegador da loja. A sessão de verdade é o cookie httpOnly do servidor
 * (o mesmo da mesa de Efeitos Sonoros); aqui só guardamos quem está logado para a interface.
 */

export type Account = { id: string; email: string; name: string; avatarUrl: string };
type State = { status: 'loading' | 'guest' | 'user'; user: Account | null };

const LOADING: State = { status: 'loading', user: null };
let state: State = LOADING;
let started = false;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAccount() {
  return useSyncExternalStore(subscribe, () => state, () => LOADING);
}

function signedIn(user: Account, cart: CartItem[]) {
  set({ status: 'user', user });
  attachRemoteCart(Array.isArray(cart) ? cart : []);
}

/** Descobre se já existe sessão (login feito aqui ou na mesa de sons). Roda uma vez por carregamento. */
export async function loadAccount() {
  if (started) return;
  started = true;
  window.addEventListener(SESSION_EXPIRED_EVENT, () => set({ status: 'guest', user: null }));
  try {
    const res = await fetch('/api/account?action=me', { credentials: 'same-origin' });
    if (!res.ok) return set({ status: 'guest', user: null });
    const data = await res.json();
    if (data?.success && data.user) signedIn(data.user, data.cart);
    else set({ status: 'guest', user: null });
  } catch {
    set({ status: 'guest', user: null });
  }
}

/** Recebe o token do botão do Google, cria a sessão no servidor e junta os carrinhos. */
export async function loginWithGoogle(credential: string): Promise<string | null> {
  try {
    const res = await fetch('/api/account?action=google', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.user) return data?.error || 'Não foi possível entrar com o Google agora.';
    signedIn(data.user, data.cart);
    return null;
  } catch {
    return 'Sem conexão. Tente de novo.';
  }
}

export async function logout() {
  try {
    await fetch('/api/account?action=logout', { method: 'POST', credentials: 'same-origin' });
  } catch {
    /* mesmo sem rede, sai localmente */
  }
  try {
    // A mesa de sons guarda quem está logado no navegador; sem isso ela continuaria mostrando o mestre.
    window.localStorage.removeItem('st_user');
    window.localStorage.removeItem('st_table_profiles');
    window.localStorage.removeItem('st_active_profile');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).google?.accounts?.id?.disableAutoSelect();
  } catch {}
  detachRemoteCart();
  set({ status: 'guest', user: null });
}
