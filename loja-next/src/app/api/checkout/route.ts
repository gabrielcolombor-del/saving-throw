import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getProductByIdUncached, parseImageList } from '@/lib/products';
import { isPurchasableOnline, normalizeOption, optionTitle, roundMoney, shippingFor, unitPrice } from '@/lib/pricing';
import { insertOrder, setPreference, type Customer, type OrderItem } from '@/lib/orders';
import { createPreference, mercadoPagoConfigured } from '@/lib/mercadopago';
import { clientIp, isBlocked, recordFailure } from '@/lib/rate-limit';
import { SITE_URL } from '@/lib/site';

/*
 * Cria o pedido e a preferência do Checkout Pro. O navegador manda só ids, opções e quantidades;
 * nomes e preços saem do banco.
 */

export const dynamic = 'force-dynamic';

/**
 * Endereço para onde o Mercado Pago devolve o cliente e manda as notificações.
 * Nas prévias da Vercel, a URL fixa da branch: assim o teste volta para o mesmo código.
 */
function checkoutSiteUrl(): string {
  if (process.env.CHECKOUT_SITE_URL) return process.env.CHECKOUT_SITE_URL.replace(/\/$/, '');
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_BRANCH_URL) return `https://${process.env.VERCEL_BRANCH_URL}`;
  return SITE_URL;
}

const UFS = new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '));
const LIMIT = { max: 15, windowMinutes: 10 };

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
const digits = (v: unknown) => (typeof v === 'string' ? v.replace(/\D/g, '') : '');

function parseCustomer(raw: Record<string, unknown>): { customer?: Customer; error?: string } {
  const c: Customer = {
    name: text(raw.name, 120),
    email: text(raw.email, 160).toLowerCase(),
    phone: digits(raw.phone).slice(0, 13),
    cep: digits(raw.cep).slice(0, 8),
    street: text(raw.street, 160),
    number: text(raw.number, 20),
    complement: text(raw.complement, 80),
    district: text(raw.district, 80),
    city: text(raw.city, 80),
    state: text(raw.state, 2).toUpperCase(),
    notes: text(raw.notes, 500),
  };
  if (c.name.split(' ').length < 2) return { error: 'Informe nome e sobrenome.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) return { error: 'E-mail inválido.' };
  if (c.phone.length < 10) return { error: 'Telefone inválido (com DDD).' };
  if (c.cep.length !== 8) return { error: 'CEP inválido.' };
  if (!c.street || !c.number || !c.district || !c.city) return { error: 'Preencha o endereço completo.' };
  if (!UFS.has(c.state)) return { error: 'Estado (UF) inválido.' };
  return { customer: c };
}

export async function POST(request: Request) {
  if (!pool) return NextResponse.json({ error: 'Loja temporariamente indisponível.' }, { status: 503 });
  if (!mercadoPagoConfigured()) return NextResponse.json({ error: 'Pagamento online ainda não está disponível.' }, { status: 503 });

  const ip = clientIp(request);
  if (await isBlocked('checkout', ip, LIMIT)) {
    return NextResponse.json({ error: 'Muitas tentativas. Aguarde alguns minutos.' }, { status: 429 });
  }
  await recordFailure('checkout', ip);

  let body: { items?: unknown; customer?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const { customer, error } = parseCustomer((body.customer ?? {}) as Record<string, unknown>);
  if (!customer) return NextResponse.json({ error }, { status: 400 });

  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
  if (rawItems.length === 0) return NextResponse.json({ error: 'Carrinho vazio.' }, { status: 400 });

  // Junta linhas repetidas (mesmo produto e opção) e lê cada produto uma vez.
  // Cada item do carrinho: { id, option (rótulo da opção), qty }.
  const merged = new Map<string, { id: string; option: unknown; quantity: number }>();
  for (const raw of rawItems as Record<string, unknown>[]) {
    const id = text(raw?.id, 255);
    const quantity = Math.floor(Number(raw?.qty ?? raw?.quantity));
    if (!id || !Number.isFinite(quantity) || quantity < 1) continue;
    const key = `${id}|${text(raw?.option, 200)}`;
    const prev = merged.get(key);
    merged.set(key, { id, option: raw?.option, quantity: Math.min(20, (prev?.quantity ?? 0) + quantity) });
  }

  const items: OrderItem[] = [];
  for (const { id, option, quantity } of merged.values()) {
    const product = await getProductByIdUncached(id);
    if (!product || !isPurchasableOnline(product)) {
      return NextResponse.json({ error: `Produto indisponível para compra online: ${product?.name ?? id}` }, { status: 400 });
    }
    const opt = normalizeOption(product, option);
    const image = parseImageList(product.image_url)[0];
    items.push({
      id: String(product.id),
      name: String(product.name),
      option: opt,
      optionTitle: optionTitle(product, opt),
      unitPrice: roundMoney(unitPrice(product, opt)),
      quantity,
      image: image && !image.startsWith('data:') ? image : null,
    });
  }
  if (items.length === 0) return NextResponse.json({ error: 'Carrinho vazio.' }, { status: 400 });

  const subtotal = roundMoney(items.reduce((s, i) => s + i.unitPrice * i.quantity, 0));
  const shipping = shippingFor(subtotal);
  const total = roundMoney(subtotal + shipping);
  const orderId = crypto.randomUUID();

  try {
    await insertOrder({ id: orderId, items, subtotal, shipping, total, customer });

    const siteUrl = checkoutSiteUrl();
    // Fotos sempre pelo domínio público: a prévia da Vercel exige login e o Mercado Pago não as veria.
    const abs = (u?: string | null) => (u ? (u.startsWith('http') ? u : `${SITE_URL}${u}`) : undefined);
    const preference = await createPreference({
      orderId,
      siteUrl,
      payer: { name: customer.name, email: customer.email, phone: customer.phone },
      items: [
        ...items.map((i) => ({
          id: i.id,
          title: i.optionTitle ? `${i.name} — ${i.optionTitle}` : i.name,
          picture_url: abs(i.image),
          quantity: i.quantity,
          unit_price: i.unitPrice,
        })),
        ...(shipping > 0 ? [{ id: 'frete', title: 'Frete (todo o Brasil)', quantity: 1, unit_price: shipping }] : []),
      ],
    });
    await setPreference(orderId, preference.id);

    return NextResponse.json({ orderId, checkoutUrl: preference.init_point });
  } catch (e) {
    console.error('Checkout: falha ao criar pedido/preferência:', (e as Error).message);
    return NextResponse.json({ error: 'Não foi possível iniciar o pagamento. Tente novamente.' }, { status: 502 });
  }
}
