"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { brl, cartCount, cartTotal, cartWhatsAppLink, useCart } from '@/lib/cart';
import { loadAccount, useAccount } from '@/lib/account-client';
import { FLAT_SHIPPING, shippingFor } from '@/lib/pricing';
import { FREE_SHIPPING_MIN } from '@/lib/site';

/* Dados de entrega + envio do carrinho para /api/checkout, que devolve o link do Mercado Pago. */

type Form = {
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

const EMPTY: Form = { name: '', email: '', phone: '', cep: '', street: '', number: '', complement: '', district: '', city: '', state: '', notes: '' };
const DRAFT_KEY = 'st-checkout-draft-v1';

function readDraft(): Form {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    return draft && typeof draft === 'object' ? { ...EMPTY, ...draft } : EMPTY;
  } catch {
    return EMPTY;
  }
}

const input = 'w-full text-black border border-zinc-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:border-amber-600 focus:outline-none';
const label = 'block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1';

export function CheckoutForm() {
  const items = useCart();
  const account = useAccount();
  // O formulário só aparece com o carrinho já lido do navegador (nunca no HTML do servidor),
  // então dá para ler o rascunho direto na criação do estado.
  const [form, setForm] = useState<Form>(readDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cepStatus, setCepStatus] = useState('');

  const subtotal = cartTotal(items);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const blocked = items.some((i) => i.id === 'personalizada');

  useEffect(() => {
    loadAccount();
  }, []);

  // Nome e e-mail da conta Google entram enquanto a pessoa não digitar outros.
  const values: Form = { ...form, name: form.name || account.user?.name || '', email: form.email || account.user?.email || '' };

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function lookupCep(raw: string) {
    const cep = raw.replace(/\D/g, '');
    if (cep.length !== 8) return;
    setCepStatus('Buscando endereço...');
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (data.erro) {
        setCepStatus('CEP não encontrado. Preencha o endereço manualmente.');
        return;
      }
      setForm((f) => ({
        ...f,
        street: f.street || data.logradouro || '',
        district: f.district || data.bairro || '',
        city: data.localidade || f.city,
        state: data.uf || f.state,
      }));
      setCepStatus('');
    } catch {
      setCepStatus('');
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...values, notes: '' }));
    } catch {
      /* sem storage: segue sem rascunho */
    }
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items.map((i) => ({ id: i.id, option: i.option, qty: i.qty })), customer: values }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.checkoutUrl) {
        setError(data.error || 'Não foi possível iniciar o pagamento. Tente novamente.');
        setBusy(false);
        return;
      }
      window.location.assign(data.checkoutUrl);
    } catch {
      setError('Sem conexão. Verifique a internet e tente novamente.');
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="bg-white text-black border border-zinc-200 rounded-2xl p-10 text-center shadow-sm">
        <i className="fa-solid fa-dice-d20 text-5xl text-zinc-300 mb-4"></i>
        <p className="text-zinc-600 mb-6">Seu carrinho está vazio.</p>
        <Link href="/miniaturas" className="bg-black text-[#EBE3CB] hover:bg-zinc-800 px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider">
          Ver Miniaturas
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
      <div className="bg-white text-black border border-zinc-200 rounded-2xl p-5 md:p-7 shadow-sm space-y-6">
        <section>
          <h2 className="font-bold uppercase tracking-wider text-sm mb-4">Seus dados</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={label} htmlFor="ck-name">Nome completo</label>
              <input id="ck-name" className={input} value={values.name} onChange={set('name')} autoComplete="name" required />
            </div>
            <div>
              <label className={label} htmlFor="ck-email">E-mail</label>
              <input id="ck-email" type="email" className={input} value={values.email} onChange={set('email')} autoComplete="email" required />
            </div>
            <div>
              <label className={label} htmlFor="ck-phone">WhatsApp (com DDD)</label>
              <input id="ck-phone" type="tel" className={input} value={values.phone} onChange={set('phone')} autoComplete="tel" placeholder="(27) 99999-9999" required />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-bold uppercase tracking-wider text-sm mb-4">Endereço de entrega</h2>
          <div className="grid grid-cols-6 gap-3">
            <div className="col-span-6 sm:col-span-2">
              <label className={label} htmlFor="ck-cep">CEP</label>
              <input id="ck-cep" inputMode="numeric" className={input} value={values.cep} onChange={set('cep')} onBlur={(e) => lookupCep(e.target.value)} autoComplete="postal-code" placeholder="00000-000" required />
            </div>
            <div className="col-span-6 sm:col-span-4 flex items-end">
              {cepStatus && <p className="text-xs text-zinc-500 pb-3">{cepStatus}</p>}
            </div>
            <div className="col-span-6 sm:col-span-4">
              <label className={label} htmlFor="ck-street">Rua</label>
              <input id="ck-street" className={input} value={values.street} onChange={set('street')} autoComplete="address-line1" required />
            </div>
            <div className="col-span-2 sm:col-span-2">
              <label className={label} htmlFor="ck-number">Número</label>
              <input id="ck-number" className={input} value={values.number} onChange={set('number')} required />
            </div>
            <div className="col-span-4 sm:col-span-3">
              <label className={label} htmlFor="ck-complement">Complemento</label>
              <input id="ck-complement" className={input} value={values.complement} onChange={set('complement')} autoComplete="address-line2" placeholder="Apto, bloco (opcional)" />
            </div>
            <div className="col-span-6 sm:col-span-3">
              <label className={label} htmlFor="ck-district">Bairro</label>
              <input id="ck-district" className={input} value={values.district} onChange={set('district')} required />
            </div>
            <div className="col-span-4">
              <label className={label} htmlFor="ck-city">Cidade</label>
              <input id="ck-city" className={input} value={values.city} onChange={set('city')} autoComplete="address-level2" required />
            </div>
            <div className="col-span-2">
              <label className={label} htmlFor="ck-state">UF</label>
              <input id="ck-state" className={`${input} uppercase`} maxLength={2} value={values.state} onChange={set('state')} autoComplete="address-level1" required />
            </div>
            <div className="col-span-6">
              <label className={label} htmlFor="ck-notes">Observações</label>
              <textarea id="ck-notes" rows={2} className={`${input} resize-none`} value={values.notes} onChange={set('notes')} placeholder="Opcional" />
            </div>
          </div>
        </section>
      </div>

      <aside className="bg-white text-black border border-zinc-200 rounded-2xl p-5 shadow-sm lg:sticky lg:top-28 space-y-4">
        <h2 className="font-bold uppercase tracking-wider text-sm">Resumo ({cartCount(items)} {cartCount(items) === 1 ? 'item' : 'itens'})</h2>
        <ul className="divide-y divide-zinc-100 max-h-72 overflow-y-auto">
          {items.map((i) => (
            <li key={i.key} className="py-2.5 flex gap-3 text-sm">
              {i.image ? <img src={i.image} alt="" className="w-12 h-12 rounded-md object-contain bg-zinc-100 border border-zinc-200 shrink-0" /> : null}
              <div className="flex-1 min-w-0">
                <p className="font-bold leading-snug line-clamp-2">{i.name}</p>
                {i.option && <p className="text-[11px] text-zinc-500">{i.option}</p>}
                <p className="text-[11px] text-zinc-500">{i.qty}x R$ {brl(i.price)}</p>
              </div>
              <span className="font-bold tabular-nums whitespace-nowrap">R$ {brl(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>

        <dl className="text-sm space-y-1.5 border-t border-zinc-200 pt-3">
          <div className="flex justify-between"><dt className="text-zinc-600">Subtotal</dt><dd className="tabular-nums">R$ {brl(subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt className="text-zinc-600">Frete</dt>
            <dd className="tabular-nums">{shipping === 0 ? <strong className="text-emerald-700">Grátis</strong> : `R$ ${brl(FLAT_SHIPPING)}`}</dd>
          </div>
          {shipping > 0 && (
            <p className="text-[11px] text-amber-800">Faltam R$ {brl(FREE_SHIPPING_MIN - subtotal)} para o frete grátis.</p>
          )}
          <div className="flex justify-between items-baseline pt-2 border-t border-zinc-100">
            <dt className="font-bold uppercase text-xs tracking-wider">Total</dt>
            <dd className="text-2xl font-black tabular-nums">R$ {brl(total)}</dd>
          </div>
        </dl>

        {blocked && (
          <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-3">
            A Miniatura Personalizada é combinada pelo WhatsApp. Remova-a do carrinho para pagar o restante aqui.
          </p>
        )}
        {error && <p className="text-xs bg-red-50 border border-red-200 text-red-800 rounded-lg p-3" role="alert">{error}</p>}

        <button
          type="submit"
          disabled={busy || blocked}
          className="w-full bg-[#009ee3] hover:bg-[#0089c7] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold uppercase tracking-wider py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {busy ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-lock"></i>}
          {busy ? 'Abrindo o Mercado Pago...' : 'Pagar com Mercado Pago'}
        </button>
        <p className="text-[11px] text-zinc-500 text-center">
          Você será levado ao Mercado Pago para pagar com Pix, cartão ou boleto. Produção sob demanda; o prazo começa após a confirmação do pagamento.
        </p>
        <a
          href={cartWhatsAppLink(items, { name: values.name, notes: values.notes })}
          target="_blank"
          rel="noreferrer"
          className="block text-center text-xs text-zinc-600 hover:text-black underline"
        >
          <i className="fa-brands fa-whatsapp mr-1 text-green-600"></i>Prefiro combinar pelo WhatsApp
        </a>
      </aside>
    </form>
  );
}
