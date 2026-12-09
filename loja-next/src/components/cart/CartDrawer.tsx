"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FREE_SHIPPING_MIN } from '@/lib/site';
import { brl, cartCount, cartTotal, cartWhatsAppLink, clearCart, removeFromCart, setQty, useCart } from '@/lib/cart';
import { loadAccount, logout, useAccount } from '@/lib/account-client';
import { GoogleSignInButton } from '@/components/account/GoogleSignInButton';
import { OPEN_CART_EVENT } from './AddToCartButton';

/* Ícone do carrinho (com contador) + gaveta lateral com os itens; fecha pelo checkout (Mercado Pago) ou pelo WhatsApp. */

export function CartDrawer({ onNavigate }: { onNavigate?: () => void }) {
  const items = useCart();
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');

  const count = cartCount(items);
  const total = cartTotal(items);
  const missing = Math.max(0, FREE_SHIPPING_MIN - total);

  // Descobre se já há sessão (feita na loja ou na mesa de sons) e traz o carrinho salvo.
  useEffect(() => {
    loadAccount();
  }, []);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_CART_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CART_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          onNavigate?.();
          setOpen(true);
        }}
        className="relative w-10 h-10 shrink-0 flex items-center justify-center rounded-full hover:bg-black/10 transition-colors cursor-pointer text-xl"
        aria-label={`Abrir carrinho (${count} ${count === 1 ? 'item' : 'itens'})`}
      >
        <i className="fa-solid fa-cart-shopping"></i>
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-amber-600 text-white text-[11px] font-black flex items-center justify-center tabular-nums">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Carrinho">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col text-black">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
              <h2 className="font-title text-2xl">Seu Carrinho</h2>
              <button type="button" onClick={() => setOpen(false)} className="w-10 h-10 rounded-full hover:bg-zinc-100 flex items-center justify-center text-xl cursor-pointer" aria-label="Fechar carrinho">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Conta: a mesma da mesa de Efeitos Sonoros. */}
            {account.status === 'user' && account.user ? (
              <div className="flex items-center gap-3 px-5 py-3 border-b border-zinc-200 bg-zinc-50">
                {account.user.avatarUrl ? (
                  <img src={account.user.avatarUrl} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center"><i className="fa-solid fa-user text-zinc-500 text-sm"></i></span>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{account.user.name}</p>
                  <p className="text-[11px] text-emerald-700"><i className="fa-solid fa-cloud mr-1"></i>Carrinho salvo na sua conta</p>
                </div>
                <button type="button" onClick={() => logout()} className="text-xs text-zinc-500 hover:text-red-600 underline cursor-pointer">
                  Sair
                </button>
              </div>
            ) : account.status === 'guest' ? (
              <div className="px-5 py-3 border-b border-zinc-200 bg-zinc-50 flex flex-col items-center gap-2">
                <p className="text-xs text-zinc-600 text-center">
                  <strong>Faça login para salvar seu carrinho</strong> e aproveitar os outros recursos do site, como suas mesas de efeitos sonoros.
                  <span className="block text-[11px] text-zinc-400 mt-0.5">Opcional: dá para fechar o pedido sem entrar.</span>
                </p>
                <GoogleSignInButton />
              </div>
            ) : null}

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <i className="fa-solid fa-dice-d20 text-5xl text-zinc-300"></i>
                <p className="text-zinc-500 text-sm">Seu carrinho está vazio.</p>
                <Link href="/miniaturas" onClick={() => setOpen(false)} className="bg-black text-[#EBE3CB] hover:bg-zinc-800 px-5 py-3 rounded-lg text-xs font-bold uppercase tracking-wider">
                  Ver Miniaturas
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto divide-y divide-zinc-100 px-5">
                  {items.map((i) => (
                    <li key={i.key} className="py-4 flex gap-3">
                      <Link href={`/produto/${i.id}`} onClick={() => setOpen(false)} className="shrink-0">
                        {i.image ? (
                          <img src={i.image} alt={i.name} className="w-16 h-16 rounded-lg object-contain bg-zinc-100 border border-zinc-200" />
                        ) : (
                          <span className="block w-16 h-16 rounded-lg bg-zinc-200" />
                        )}
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/produto/${i.id}`} onClick={() => setOpen(false)} className="font-bold text-sm leading-snug line-clamp-2 hover:text-amber-700">
                          {i.name}
                        </Link>
                        {i.option && <p className="text-[11px] text-zinc-500 mt-0.5">{i.option}</p>}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-zinc-300 rounded-lg overflow-hidden">
                            <button type="button" onClick={() => setQty(i.key, i.qty - 1)} className="w-8 h-8 hover:bg-zinc-100 cursor-pointer" aria-label={`Diminuir quantidade de ${i.name}`}>
                              <i className="fa-solid fa-minus text-xs"></i>
                            </button>
                            <span className="w-8 text-center text-sm font-bold tabular-nums">{i.qty}</span>
                            <button type="button" onClick={() => setQty(i.key, i.qty + 1)} className="w-8 h-8 hover:bg-zinc-100 cursor-pointer" aria-label={`Aumentar quantidade de ${i.name}`}>
                              <i className="fa-solid fa-plus text-xs"></i>
                            </button>
                          </div>
                          <span className="font-black text-sm tabular-nums">R$ {brl(i.price * i.qty)}</span>
                        </div>
                      </div>
                      <button type="button" onClick={() => removeFromCart(i.key)} className="self-start text-zinc-400 hover:text-red-600 w-8 h-8 cursor-pointer" aria-label={`Remover ${i.name}`}>
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-zinc-200 px-5 py-4 space-y-3 bg-zinc-50">
                  <div className={`text-xs rounded-lg px-3 py-2 border ${missing === 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                    <i className="fa-solid fa-truck-fast mr-1.5"></i>
                    {missing === 0 ? (
                      <strong>Seu pedido tem frete grátis!</strong>
                    ) : (
                      <span>
                        Faltam <strong>R$ {brl(missing)}</strong> para o frete grátis
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={account.user ? `Seu nome (${account.user.name})` : 'Seu nome (opcional)'}
                      className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm bg-white"
                    />
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Observações (opcional)"
                      rows={2}
                      className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm bg-white resize-none"
                    />
                  </div>

                  <div className="flex justify-between items-baseline">
                    <span className="text-xs uppercase font-bold tracking-wider text-zinc-500">
                      Total ({count} {count === 1 ? 'item' : 'itens'})
                    </span>
                    <span className="text-2xl font-black tabular-nums">R$ {brl(total)}</span>
                  </div>

                  <Link
                    href="/checkout"
                    onClick={() => setOpen(false)}
                    className="w-full bg-[#009ee3] hover:bg-[#0089c7] text-white font-bold uppercase tracking-wider py-4 rounded-xl flex items-center justify-center gap-3 transition-colors"
                  >
                    <i className="fa-solid fa-lock"></i>
                    Pagar no Site
                  </Link>
                  <p className="-mt-1 text-[11px] text-zinc-500 text-center">Pix, cartão em até 12x ou boleto, pelo Mercado Pago</p>
                  <a
                    href={cartWhatsAppLink(items, { name: name || account.user?.name, notes })}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase tracking-wider py-3 text-xs rounded-xl flex items-center justify-center gap-3 transition-colors"
                  >
                    <i className="fa-brands fa-whatsapp text-lg text-green-500"></i>
                    Fechar Pedido no WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Esvaziar o carrinho?')) clearCart();
                    }}
                    className="w-full text-xs text-zinc-500 hover:text-red-600 underline cursor-pointer"
                  >
                    Esvaziar carrinho
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
