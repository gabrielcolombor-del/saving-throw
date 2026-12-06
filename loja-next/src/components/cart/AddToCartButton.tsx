"use client";

import { useEffect, useRef, useState } from 'react';
import { addToCart } from '@/lib/cart';

type Props = {
  id: string;
  name: string;
  option: string;
  price: number;
  image: string;
  className?: string;
  /** Versão compacta para os cards do catálogo. */
  compact?: boolean;
};

/** Evento que abre a gaveta do carrinho (ouvido pelo CartDrawer no Header). */
export const OPEN_CART_EVENT = 'st-cart-open';
export const openCart = () => window.dispatchEvent(new Event(OPEN_CART_EVENT));

export function AddToCartButton({ id, name, option, price, image, className = '', compact }: Props) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({ id, name, option, price, image });
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  const label = added ? 'Adicionado!' : compact ? 'Adicionar' : 'Adicionar ao Carrinho';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-live="polite"
      className={`${added ? 'bg-emerald-600 hover:bg-emerald-600 border-emerald-600' : 'bg-amber-600 hover:bg-amber-700 border-amber-600'} text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer border ${className}`}
    >
      <i className={`fa-solid ${added ? 'fa-check' : 'fa-cart-plus'}`}></i>
      {label}
    </button>
  );
}
