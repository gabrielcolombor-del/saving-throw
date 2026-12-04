import { NextResponse } from 'next/server';
import { readCookie } from '@/lib/auth';
import { carregarEstado, ErroMesa, executarAcao, prepararMesa } from '@/lib/wwe/mesa';
import { lerSessao, WWE_COOKIE } from '@/lib/wwe/sessao';

/** Toda mudança na mesa passa por aqui; a resposta já traz o estado novo para a tela. */
export async function POST(request: Request) {
  try {
    const token = readCookie(request, WWE_COOKIE);
    if (!token) return NextResponse.json({ error: 'Entre na mesa de novo.' }, { status: 401 });
    const corpo = await request.json().catch(() => null);
    if (!corpo || typeof corpo !== 'object') return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
    await prepararMesa();
    const sessao = await lerSessao(token);
    if (!sessao) return NextResponse.json({ error: 'Entre na mesa de novo.' }, { status: 401 });
    const { rolagem, senha } = await executarAcao(sessao, corpo);
    return NextResponse.json({ estado: await carregarEstado(sessao), rolagem, senha });
  } catch (e) {
    if (e instanceof ErroMesa) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('Mesa WWE, ação:', (e as Error).message);
    return NextResponse.json({ error: 'A mesa não respondeu. Tente de novo.' }, { status: 503 });
  }
}
