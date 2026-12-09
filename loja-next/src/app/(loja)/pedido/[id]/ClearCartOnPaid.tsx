"use client";

import { useEffect } from 'react';
import { clearCart } from '@/lib/cart';

/** Esvazia o carrinho quando o pedido já foi pago (ou está em análise no Mercado Pago). */
export function ClearCartOnPaid({ paid }: { paid: boolean }) {
  useEffect(() => {
    if (paid) clearCart();
  }, [paid]);
  return null;
}
