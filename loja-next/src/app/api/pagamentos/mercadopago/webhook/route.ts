import { NextResponse } from 'next/server';
import { getPayment, verifyWebhookSignature } from '@/lib/mercadopago';
import { applyPayment } from '@/lib/orders';

/*
 * Notificações do Mercado Pago. A assinatura prova a origem; mesmo assim o status vem sempre de
 * uma consulta à API (o corpo da notificação só diz qual pagamento mudou).
 */

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const url = new URL(request.url);
  let body: { type?: string; action?: string; data?: { id?: string | number } } = {};
  try {
    body = await request.json();
  } catch {
    /* algumas notificações vêm só com query string */
  }

  const type = url.searchParams.get('type') || body.type || url.searchParams.get('topic');
  const dataId = url.searchParams.get('data.id') || (body.data?.id != null ? String(body.data.id) : null);

  if (!verifyWebhookSignature(request, dataId)) {
    console.warn('[MP Webhook] assinatura inválida ou ausente', { type, dataId });
    return NextResponse.json({ error: 'assinatura inválida' }, { status: 401 });
  }

  if (type !== 'payment' || !dataId) return NextResponse.json({ ignored: true });

  try {
    const payment = await getPayment(dataId);
    const order = await applyPayment(payment);
    console.log(`[MP Webhook] pagamento ${payment.id} ${payment.status} → pedido ${order?.id ?? 'não encontrado'} (${order?.status ?? '-'})`);
    return NextResponse.json({ received: true });
  } catch (e) {
    // 500 faz o Mercado Pago tentar de novo mais tarde.
    console.error('[MP Webhook] falha ao processar:', (e as Error).message);
    return NextResponse.json({ error: 'falha ao processar' }, { status: 500 });
  }
}
