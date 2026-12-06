"use client";

import { useEffect, useRef, useState } from 'react';
import { GOOGLE_CLIENT_ID } from '@/lib/site';
import { loginWithGoogle } from '@/lib/account-client';

/* Botão oficial "Entrar com Google" (Google Identity Services), o mesmo da mesa de Efeitos Sonoros. */

const GSI_SRC = 'https://accounts.google.com/gsi/client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GoogleId = any;
const gsi = (): GoogleId | undefined =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).google?.accounts?.id;

let scriptPromise: Promise<void> | null = null;
function loadGsi(): Promise<void> {
  if (gsi()) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  const p = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
    const script = existing || document.createElement('script');
    const done = () => (gsi() ? resolve() : reject(new Error('GSI indisponível')));
    script.addEventListener('load', done, { once: true });
    script.addEventListener('error', () => reject(new Error('GSI não carregou')), { once: true });
    if (!existing) {
      script.src = GSI_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  }).catch((e) => {
    scriptPromise = null;
    throw e;
  });
  scriptPromise = p;
  return p;
}

export function GoogleSignInButton() {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadGsi()
      .then(() => {
        if (cancelled || !ref.current) return;
        // A mesa de sons também chama initialize com o callback dela; aqui reiniciamos com o da loja.
        gsi().initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (resp: { credential?: string }) => {
            if (!resp?.credential) return;
            setBusy(true);
            setError(await loginWithGoogle(resp.credential));
            setBusy(false);
          },
        });
        gsi().renderButton(ref.current, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'pill',
          locale: 'pt-BR',
          width: Math.min(320, ref.current.offsetWidth || 320),
        });
      })
      .catch(() => !cancelled && setError('Não foi possível carregar o login do Google.'));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center gap-1">
      <div ref={ref} className="w-full flex justify-center min-h-[44px]" />
      {busy && <p className="text-[11px] text-zinc-500">Entrando...</p>}
      {error && <p className="text-[11px] text-red-600 text-center">{error}</p>}
    </div>
  );
}
