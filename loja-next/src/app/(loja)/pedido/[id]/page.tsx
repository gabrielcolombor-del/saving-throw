import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { applyPayment, getOrder, ORDER_STATUS_LABELS } from '@/lib/orders';
import { getPayment, mercadoPagoConfigured } from '@/lib/mercadopago';
import { formatBRL as brl } from '@/lib/pricing';
import { WHATSAPP_NUMBER } from '@/lib/site';
import { ClearCartOnPaid } from './ClearCartOnPaid';

/*
 * Página de retorno do Mercado Pago. O id do pedido é um UUID aleatório (não dá para adivinhar
 * pedidos de outras pessoas). Quando o cliente volta com payment_id, o status é conferido na API
 * do Mercado Pago na hora, sem esperar o webhook.
 */

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Seu Pedido',
  robots: { index: false, follow: false },
};

const PAID = new Set(['approved', 'review']);

export default async function PedidoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  let order = await getOrder(id);
  if (!order) notFound();

  const paymentId = typeof sp.payment_id === 'string' ? sp.payment_id : null;
  if (paymentId && /^\d+$/.test(paymentId) && !PAID.has(order.status) && mercadoPagoConfigured()) {
    try {
      const payment = await getPayment(paymentId);
      // Só aceita o pagamento se ele for deste pedido.
      if (payment.external_reference === order.id) order = (await applyPayment(payment)) ?? order;
    } catch (e) {
      console.error('Pedido: falha ao consultar pagamento:', (e as Error).message);
    }
  }

  const paid = PAID.has(order.status);
  const waiting = order.status === 'pending' || order.status === 'in_process' || order.status === 'authorized';
  const failed = order.status === 'rejected' || order.status === 'cancelled';
  const shortId = order.id.slice(0, 8).toUpperCase();
  const firstName = order.customer.name.split(' ')[0];
  const waMsg = `Olá Saving Throw! Sobre o meu pedido #${shortId} feito pelo site.`;

  return (
    <div className="container mx-auto px-4 py-10 md:py-14 max-w-2xl">
      <ClearCartOnPaid paid={paid || order.status === 'in_process'} />

      <div className="bg-white text-black border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
        <div className={`p-6 md:p-8 text-center ${paid ? 'bg-emerald-50' : failed ? 'bg-red-50' : 'bg-amber-50'}`}>
          <i
            className={`fa-solid text-5xl mb-3 ${paid ? 'fa-circle-check text-emerald-600' : failed ? 'fa-circle-xmark text-red-600' : 'fa-hourglass-half text-amber-600'}`}
          ></i>
          <h1 className="font-title text-3xl md:text-4xl mb-1">
            {paid ? `Obrigado, ${firstName}!` : failed ? 'Pagamento não concluído' : 'Aguardando pagamento'}
          </h1>
          <p className="text-sm text-zinc-600">
            Pedido <strong>#{shortId}</strong> — {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </p>
          {paid && (
            <p className="text-sm text-zinc-700 mt-3">
              Recebemos seu pagamento. Vamos começar a produção e avisar pelo WhatsApp quando o pedido for enviado.
            </p>
          )}
          {waiting && (
            <p className="text-sm text-zinc-700 mt-3">
              Se você pagou com Pix ou boleto, a confirmação pode levar alguns minutos. Esta página mostra o status atualizado quando você a recarregar.
            </p>
          )}
          {failed && (
            <p className="text-sm text-zinc-700 mt-3">
              O pagamento não foi aprovado. Seu carrinho continua salvo: você pode tentar de novo com outra forma de pagamento.
            </p>
          )}
        </div>

        <div className="p-6 md:p-8 space-y-5">
          <ul className="divide-y divide-zinc-100">
            {order.items.map((i, n) => (
              <li key={n} className="py-2.5 flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold">{i.quantity}x {i.name}</p>
                  {i.optionTitle && <p className="text-[11px] text-zinc-500">{i.optionTitle}</p>}
                </div>
                <span className="tabular-nums whitespace-nowrap">R$ {brl(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="text-sm space-y-1 border-t border-zinc-200 pt-3">
            <div className="flex justify-between"><dt className="text-zinc-600">Subtotal</dt><dd className="tabular-nums">R$ {brl(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-600">Frete</dt><dd className="tabular-nums">{order.shipping === 0 ? 'Grátis' : `R$ ${brl(order.shipping)}`}</dd></div>
            <div className="flex justify-between font-black text-lg pt-1"><dt>Total</dt><dd className="tabular-nums">R$ {brl(order.total)}</dd></div>
          </dl>

          <div className="flex flex-col sm:flex-row gap-3">
            {failed ? (
              <Link href="/checkout" className="flex-1 text-center bg-[#009ee3] hover:bg-[#0089c7] text-white font-bold uppercase tracking-wider text-xs py-3.5 rounded-xl">
                Tentar novamente
              </Link>
            ) : (
              <Link href="/miniaturas" className="flex-1 text-center bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase tracking-wider text-xs py-3.5 rounded-xl">
                Continuar comprando
              </Link>
            )}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 text-center border border-zinc-300 hover:bg-zinc-50 font-bold uppercase tracking-wider text-xs py-3.5 rounded-xl"
            >
              <i className="fa-brands fa-whatsapp text-green-600 mr-1.5"></i>Falar sobre o pedido
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
