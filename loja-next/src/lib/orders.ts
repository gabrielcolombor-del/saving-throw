import { pool } from '@/lib/db';
import type { MPPayment } from '@/lib/mercadopago';
import type { ProductOption } from '@/lib/pricing';

/* Pedidos pagos pelo site (Mercado Pago). Só o servidor acessa a tabela. */

export type OrderItem = {
  id: string;
  name: string;
  option: ProductOption | null;
  optionTitle: string;
  unitPrice: number;
  quantity: number;
  image?: string | null;
};

export type Customer = {
  name: string;
  email: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  notes: string;
};

export type Order = {
  id: string;
  status: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  customer: Customer;
  mp_preference_id: string | null;
  mp_payment_id: string | null;
  mp_status_detail: string | null;
  mp_payment_method: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Rótulos dos status (os mesmos nomes de status do Mercado Pago, mais "review"). */
export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'Aguardando pagamento',
  in_process: 'Pagamento em análise',
  authorized: 'Pagamento autorizado',
  approved: 'Pago',
  rejected: 'Pagamento recusado',
  cancelled: 'Cancelado',
  refunded: 'Reembolsado',
  charged_back: 'Estornado (chargeback)',
  review: 'Pago com valor divergente — conferir',
};

let checked = false;

export async function ensureOrdersTable() {
  if (!pool || checked) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS st_orders (
      id UUID PRIMARY KEY,
      status VARCHAR(30) NOT NULL DEFAULT 'pending',
      items JSONB NOT NULL,
      subtotal NUMERIC(10,2) NOT NULL,
      shipping NUMERIC(10,2) NOT NULL,
      total NUMERIC(10,2) NOT NULL,
      customer JSONB NOT NULL,
      mp_preference_id VARCHAR(100),
      mp_payment_id VARCHAR(50),
      mp_status_detail VARCHAR(100),
      mp_payment_method VARCHAR(50),
      paid_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS st_orders_created ON st_orders (created_at DESC);
    -- Só o servidor (papel postgres) usa esta tabela; a API pública do Supabase não enxerga nada.
    ALTER TABLE st_orders ENABLE ROW LEVEL SECURITY;
  `);
  checked = true;
}

function rowToOrder(r: Record<string, unknown>): Order {
  return {
    ...(r as unknown as Order),
    subtotal: Number(r.subtotal),
    shipping: Number(r.shipping),
    total: Number(r.total),
    paid_at: r.paid_at ? new Date(r.paid_at as string).toISOString() : null,
    created_at: new Date(r.created_at as string).toISOString(),
    updated_at: new Date(r.updated_at as string).toISOString(),
  };
}

export async function insertOrder(o: Pick<Order, 'id' | 'items' | 'subtotal' | 'shipping' | 'total' | 'customer'>) {
  if (!pool) throw new Error('Banco de dados não conectado');
  await ensureOrdersTable();
  await pool.query(
    `INSERT INTO st_orders (id, items, subtotal, shipping, total, customer) VALUES ($1, $2, $3, $4, $5, $6)`,
    [o.id, JSON.stringify(o.items), o.subtotal, o.shipping, o.total, JSON.stringify(o.customer)],
  );
}

export async function setPreference(orderId: string, preferenceId: string) {
  await pool!.query('UPDATE st_orders SET mp_preference_id = $2, updated_at = NOW() WHERE id = $1', [orderId, preferenceId]);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getOrder(id: string): Promise<Order | null> {
  if (!pool || !UUID.test(id)) return null;
  await ensureOrdersTable();
  const { rows } = await pool.query('SELECT * FROM st_orders WHERE id = $1', [id]);
  return rows[0] ? rowToOrder(rows[0]) : null;
}

export async function listOrders(limit: number, offset: number): Promise<{ orders: Order[]; total: number }> {
  if (!pool) return { orders: [], total: 0 };
  await ensureOrdersTable();
  const [list, count] = await Promise.all([
    pool.query('SELECT * FROM st_orders ORDER BY created_at DESC LIMIT $1 OFFSET $2', [limit, offset]),
    pool.query('SELECT COUNT(*)::int AS n FROM st_orders'),
  ]);
  return { orders: list.rows.map(rowToOrder), total: count.rows[0].n };
}

/**
 * Aplica ao pedido um pagamento lido da API do Mercado Pago (nunca do corpo do webhook).
 * Um pedido pode ter várias tentativas: depois de pago, só o próprio pagamento aprovado muda o
 * status (reembolso, chargeback); uma tentativa recusada de outro pagamento não desfaz o "pago".
 */
export async function applyPayment(payment: MPPayment): Promise<Order | null> {
  const orderId = payment.external_reference;
  if (!orderId) return null;
  const order = await getOrder(orderId);
  if (!order) return null;

  const paymentId = String(payment.id);
  const alreadyPaid = ['approved', 'review'].includes(order.status);
  if (alreadyPaid && order.mp_payment_id && order.mp_payment_id !== paymentId) return order;

  let status = payment.status;
  // Valor menor que o do pedido: marca para conferência em vez de dar como pago.
  if (status === 'approved' && Number(payment.transaction_amount ?? 0) + 0.009 < order.total) status = 'review';

  const { rows } = await pool!.query(
    `UPDATE st_orders
        SET status = $2::varchar, mp_payment_id = $3, mp_status_detail = $4, mp_payment_method = $5,
            paid_at = CASE WHEN $2::varchar IN ('approved', 'review') THEN COALESCE(paid_at, $6::timestamptz, NOW()) ELSE paid_at END,
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [orderId, status, paymentId, payment.status_detail ?? null, payment.payment_method_id ?? null, payment.date_approved ?? null],
  );
  return rows[0] ? rowToOrder(rows[0]) : null;
}
