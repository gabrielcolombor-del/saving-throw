import type { Metadata, Viewport } from 'next';

/*
 * Mesa da campanha WWE (Velho Oeste): área fechada, com login próprio.
 * Fica fora do layout da loja e nunca é indexada.
 */

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: '#5a1216',
  // A barra de abas do celular fica colada embaixo e respeita a área segura do aparelho.
  viewportFit: 'cover',
};

export default function WweLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
