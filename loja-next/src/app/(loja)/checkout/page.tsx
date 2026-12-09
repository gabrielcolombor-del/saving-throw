import type { Metadata } from 'next';
import { CheckoutForm } from './CheckoutForm';

export const metadata: Metadata = {
  title: 'Finalizar Compra',
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
      <h1 className="font-title text-4xl md:text-5xl mb-2">Finalizar Compra</h1>
      <p className="text-sm text-zinc-400 mb-8">
        Pagamento seguro pelo Mercado Pago: Pix, cartão de crédito (em até 12x) ou boleto.
      </p>
      <CheckoutForm />
    </div>
  );
}
