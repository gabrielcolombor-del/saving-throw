/*
 * Preço e opção de um produto no checkout, com as mesmas regras da página do produto
 * (ProductInteractive). A API recalcula tudo a partir do banco: o preço guardado no carrinho
 * do navegador nunca é usado. Sem dependências de servidor, para a tela do checkout usar também.
 */

import { FREE_SHIPPING_MIN } from '@/lib/site';

export type ProductOption = 'unpainted' | 'painted';

type PricedProduct = {
  id?: string | number;
  type?: string | null;
  price?: unknown;
  price_unpainted?: unknown;
  price_painted?: unknown;
};

/** Frete fixo para todo o Brasil abaixo do mínimo. */
export const FLAT_SHIPPING = 25;

/** Produtos que dependem de conversa (referências do cliente) e continuam só pelo WhatsApp. */
const WHATSAPP_ONLY = new Set(['personalizada']);

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const has = (v: unknown) => v !== undefined && v !== null && v !== '';

export const isBundle = (p: PricedProduct) => p.type === 'pacote' || p.type === 'bundle';
/** Miniaturas do catálogo são só impressão 3D; a pintura fica para peças especiais (a personalizada). */
export const isPrintOnlyMini = (p: PricedProduct) => p.type === 'miniatura' && p.id !== 'personalizada';

export function hasDualPrice(p: PricedProduct): boolean {
  return !isPrintOnlyMini(p) && !isBundle(p) && has(p.price_unpainted) && has(p.price_painted);
}

/** Preço unitário da opção escolhida. */
export function unitPrice(p: PricedProduct, option: ProductOption | null | undefined): number {
  if (isBundle(p)) return num(p.price);
  if (isPrintOnlyMini(p)) return num(p.price_unpainted) || num(p.price);
  if (hasDualPrice(p)) return option === 'painted' ? num(p.price_painted) : num(p.price_unpainted) || num(p.price);
  return num(p.price) || num(p.price_unpainted);
}

/**
 * A opção só existe em produtos com dois preços; nos outros é sempre null.
 * O carrinho guarda o rótulo da opção (o mesmo de optionTitle), não a chave.
 */
export function normalizeOption(p: PricedProduct, option: unknown): ProductOption | null {
  if (!hasDualPrice(p)) return null;
  return option === 'painted' || option === optionLabels(p).painted[2] ? 'painted' : 'unpainted';
}

export function isPurchasableOnline(p: PricedProduct): boolean {
  return !WHATSAPP_ONLY.has(String(p.id)) && unitPrice(p, 'unpainted') > 0;
}

/** Rótulos das opções por tipo de produto: [botão, legenda, título completo]. */
export function optionLabels(p: PricedProduct) {
  const isArsenal = p.type === 'arsenal' || p.type === 'escudo';
  if (isArsenal)
    return {
      heading: 'Escolha a Versão:',
      unpainted: ['Sem Personalização', 'Modelo padrão', 'Sem Personalização'],
      painted: ['Com Personalização', 'Feito para a sua mesa', 'Com Personalização'],
    };
  if (p.id === 'personalizada')
    return {
      heading: 'Escolha a Finalização:',
      unpainted: ['Sem Pintura', 'Resina cinza, sem caixa', 'Sem Pintura (Resina Cinza)'],
      painted: ['Com Pintura + Caixa', 'Pintura artística e caixa de MDF', 'Com Pintura Artística + Caixa de MDF Personalizada'],
    };
  return {
    heading: 'Escolha a Finalização:',
    unpainted: ['Sem Pintura', 'Resina Cinza Premium', 'Sem Pintura (Resina Cinza)'],
    painted: ['Com Pintura', 'Pintura Artística', 'Com Pintura Artística Feita à Mão'],
  };
}

/** Texto da opção, igual ao que a página do produto grava no carrinho ('' quando não há opção). */
export function optionTitle(p: PricedProduct, option: ProductOption | null): string {
  if (isBundle(p)) return 'PACOTE ESPECIAL';
  if (isPrintOnlyMini(p)) return 'Impressão 3D em Resina (sem pintura)';
  if (!option) return '';
  return optionLabels(p)[option][2];
}

export function shippingFor(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_MIN ? 0 : FLAT_SHIPPING;
}

export const roundMoney = (v: number) => Math.round(v * 100) / 100;

export function formatBRL(v: unknown): string {
  return num(v).toFixed(2).replace('.', ',');
}
