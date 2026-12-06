"use client";

import { useSyncExternalStore } from 'react';
import { FREE_SHIPPING_MIN, WHATSAPP_NUMBER } from '@/lib/site';

/*
 * Carrinho da loja, guardado no navegador do cliente (localStorage).
 * Com login (Google, a mesma conta da mesa de Efeitos Sonoros), cada mudança também
 * é salva na conta: o carrinho acompanha o cliente em qualquer aparelho.
 * Por enquanto o fechamento manda a lista pelo WhatsApp; depois o mesmo
 * conteúdo vira o pedido do checkout com Stripe.
 */

export type CartItem = {
  /** id do produto + opção escolhida: a mesma peça em versões diferentes vira linhas separadas. */
  key: string;
  id: string;
  name: string;
  option: string;
  price: number;
  image: string;
  qty: number;
};

type NewItem = Omit<CartItem, 'key' | 'qty'>;

const STORAGE_KEY = 'st-cart-v1';
const EMPTY: CartItem[] = [];

let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) items = parsed.filter((i) => i && i.key && i.qty > 0);
  } catch {
    items = EMPTY;
  }
}

function commit(next: CartItem[], { skipRemote = false } = {}) {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* navegador sem storage (aba anônima restrita): o carrinho vale só nesta visita */
  }
  listeners.forEach((l) => l());
  if (remote && !skipRemote) scheduleRemoteSave();
}

/* ---------- Carrinho salvo na conta ---------- */

export const SESSION_EXPIRED_EVENT = 'st-session-expired';
let remote = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleRemoteSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    try {
      const res = await fetch('/api/account?action=save_cart', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (res.status === 401) {
        remote = false;
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
    } catch {
      /* sem rede: o carrinho continua no navegador e vai na próxima mudança */
    }
  }, 600);
}

/** Ao entrar: junta o carrinho deste navegador com o salvo na conta e passa a salvar as mudanças. */
export function attachRemoteCart(serverItems: CartItem[]) {
  load();
  const merged = new Map<string, CartItem>();
  for (const i of serverItems) merged.set(i.key, i);
  for (const i of items) {
    const prev = merged.get(i.key);
    merged.set(i.key, prev ? { ...i, qty: Math.max(prev.qty, i.qty) } : i);
  }
  const next = Array.from(merged.values());
  const changed = JSON.stringify(next) !== JSON.stringify(serverItems);
  remote = true;
  commit(next, { skipRemote: !changed });
}

/** Ao sair: para de salvar e limpa o carrinho deste navegador (ele continua guardado na conta). */
export function detachRemoteCart() {
  remote = false;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
  commit(EMPTY, { skipRemote: true });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Mantém abas abertas do site com o mesmo carrinho.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    loaded = false;
    load();
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function getSnapshot() {
  load();
  return items;
}

const getServerSnapshot = () => EMPTY;

export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function addToCart(item: NewItem, qty = 1) {
  load();
  const key = `${item.id}::${item.option}`;
  const existing = items.find((i) => i.key === key);
  commit(
    existing
      ? items.map((i) => (i.key === key ? { ...i, qty: i.qty + qty, price: item.price } : i))
      : [...items, { ...item, key, qty }],
  );
}

export function setQty(key: string, qty: number) {
  load();
  commit(qty <= 0 ? items.filter((i) => i.key !== key) : items.map((i) => (i.key === key ? { ...i, qty } : i)));
}

export function removeFromCart(key: string) {
  setQty(key, 0);
}

export function clearCart() {
  commit(EMPTY);
}

export const cartCount = (list: CartItem[]) => list.reduce((s, i) => s + i.qty, 0);
export const cartTotal = (list: CartItem[]) => list.reduce((s, i) => s + i.price * i.qty, 0);

export const brl = (v: number) => v.toFixed(2).replace('.', ',');

/** Mensagem do pedido para o WhatsApp da loja. */
export function cartWhatsAppLink(list: CartItem[], customer?: { name?: string; notes?: string }) {
  const total = cartTotal(list);
  const lines = list.map((i, n) => {
    const opt = i.option ? ` — ${i.option}` : '';
    return `${n + 1}. *${i.name}*${opt}\n    ${i.qty}x R$ ${brl(i.price)} = R$ ${brl(i.price * i.qty)}`;
  });

  let msg = `Olá Saving Throw! 🎲\n\nQuero fechar este pedido pelo site:\n\n${lines.join('\n')}\n\n`;
  msg += `*Itens:* ${cartCount(list)}\n*Total:* R$ ${brl(total)}\n`;
  msg +=
    total >= FREE_SHIPPING_MIN
      ? '✅ Pedido com frete grátis\n'
      : `(Faltam R$ ${brl(FREE_SHIPPING_MIN - total)} para o frete grátis)\n`;
  if (customer?.name?.trim()) msg += `\n*Nome:* ${customer.name.trim()}`;
  if (customer?.notes?.trim()) msg += `\n*Observações:* ${customer.notes.trim()}`;
  msg += '\n\nPodemos combinar o pagamento e o envio?';

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
