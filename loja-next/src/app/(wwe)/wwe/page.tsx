import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Mesa } from '@/components/wwe/Mesa';
import { carregarEstado, prepararMesa } from '@/lib/wwe/mesa';
import type { Estado } from '@/lib/wwe/regras';
import { lerSessao, WWE_COOKIE } from '@/lib/wwe/sessao';

export const metadata: Metadata = {
  title: 'WWE: mesa do Velho Oeste',
  description: 'Mesa da campanha WWE.',
};

/** Sem sessão mostra o login; com sessão, a tela do mestre ou a do jogador. */
export default async function Page() {
  const token = (await cookies()).get(WWE_COOKIE)?.value;
  let estado: Estado | null = null;
  if (token) {
    try {
      await prepararMesa();
      const sessao = await lerSessao(token);
      if (sessao) estado = await carregarEstado(sessao);
    } catch (e) {
      console.error('Mesa WWE, página:', (e as Error).message);
    }
  }
  return <Mesa inicial={estado} />;
}
