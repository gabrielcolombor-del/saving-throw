import crypto from 'node:crypto';

/*
 * Mercado Pago (Checkout Pro) pela API REST, sem SDK.
 *
 * Variáveis de ambiente:
 *   MP_ACCESS_TOKEN    Access Token da aplicação (credenciais de teste ou de produção; os dois começam com "APP_USR-").
 *   MP_WEBHOOK_SECRET  "assinatura secreta" da tela de Webhooks da aplicação; sem ela o webhook recusa tudo.
 */

// MP_API_URL só existe para testes locais contra um servidor falso; em produção fica vazio.
const API = (process.env.MP_API_URL || 'https://api.mercadopago.com').replace(/\/$/, '');

export function mercadoPagoConfigured(): boolean {
  return Boolean(process.env.MP_ACCESS_TOKEN);
}

async function mp<T>(path: string, init?: RequestInit & { idempotencyKey?: string }): Promise<T> {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) throw new Error('MP_ACCESS_TOKEN não configurado');
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.idempotencyKey ? { 'X-Idempotency-Key': init.idempotencyKey } : {}),
      ...init?.headers,
    },
    cache: 'no-store',
  });
  const text = await res.text();
  if (!res.ok) throw new MercadoPagoError(res.status, `Mercado Pago ${res.status} em ${path}: ${text.slice(0, 500)}`);
  return JSON.parse(text) as T;
}

export class MercadoPagoError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * URL das notificações. Nas prévias da Vercel (protegidas por login), leva a chave do
 * "Protection Bypass for Automation" para o Mercado Pago conseguir chegar ao webhook.
 * Em produção, o domínio próprio não tem essa proteção e a chave nunca é enviada.
 */
function notificationUrl(siteUrl: string): string {
  const url = new URL(`${siteUrl}/api/pagamentos/mercadopago/webhook`);
  url.searchParams.set('source_news', 'webhooks');
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  if (process.env.VERCEL_ENV === 'preview' && bypass) url.searchParams.set('x-vercel-protection-bypass', bypass);
  return url.toString();
}

export type PreferenceItem = { id: string; title: string; description?: string; picture_url?: string; quantity: number; unit_price: number };

export type PreferenceInput = {
  orderId: string;
  items: PreferenceItem[];
  payer: { name: string; email: string; phone?: string };
  siteUrl: string;
};

export async function createPreference({ orderId, items, payer, siteUrl }: PreferenceInput) {
  const back = `${siteUrl}/pedido/${orderId}`;
  // O Mercado Pago só aceita notification_url e auto_return com endereço público https.
  const isPublic = siteUrl.startsWith('https://');
  const [firstName, ...rest] = payer.name.trim().split(/\s+/);
  const body = {
    items: items.map((i) => ({ ...i, currency_id: 'BRL' })),
    payer: {
      name: firstName,
      surname: rest.join(' ') || undefined,
      email: payer.email,
    },
    external_reference: orderId,
    back_urls: { success: back, pending: back, failure: back },
    ...(isPublic ? { auto_return: 'approved', notification_url: notificationUrl(siteUrl) } : {}),
    statement_descriptor: 'SAVINGTHROW',
    payment_methods: { installments: 12 },
    metadata: { order_id: orderId },
  };
  return mp<{ id: string; init_point: string; sandbox_init_point?: string }>('/checkout/preferences', {
    method: 'POST',
    body: JSON.stringify(body),
    idempotencyKey: orderId,
  });
}

export type MPPayment = {
  id: number;
  status: string;
  status_detail?: string;
  external_reference?: string | null;
  transaction_amount?: number;
  payment_method_id?: string;
  payment_type_id?: string;
  date_approved?: string | null;
};

export function getPayment(paymentId: string | number) {
  return mp<MPPayment>(`/v1/payments/${encodeURIComponent(String(paymentId))}`);
}

/**
 * Confere o cabeçalho x-signature ("ts=...,v1=...") do webhook.
 * Manifesto documentado pelo Mercado Pago: "id:<data.id>;request-id:<x-request-id>;ts:<ts>;"
 * (partes ausentes são omitidas; data.id alfanumérico vai em minúsculas).
 */
export function verifyWebhookSignature(request: Request, dataId: string | null): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET;
  const header = request.headers.get('x-signature');
  if (!secret || !header) return false;

  const parts = Object.fromEntries(
    header.split(',').map((kv) => {
      const [k, ...v] = kv.trim().split('=');
      return [k, v.join('=')];
    }),
  );
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  const requestId = request.headers.get('x-request-id');
  let manifest = '';
  if (dataId) manifest += `id:${/^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId};`;
  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${ts};`;

  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(v1, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
