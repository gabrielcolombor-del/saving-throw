import { NextResponse } from 'next/server';
import { readCookie } from '@/lib/auth';
import { carregarEstado, prepararMesa } from '@/lib/wwe/mesa';
import { lerSessao, WWE_COOKIE } from '@/lib/wwe/sessao';

export async function GET(request: Request) {
  try {
    const token = readCookie(request, WWE_COOKIE);
    if (!token) return NextResponse.json({ error: 'Entre na mesa de novo.' }, { status: 401 });
    await prepararMesa();
    const sessao = await lerSessao(token);
    if (!sessao) return NextResponse.json({ error: 'Entre na mesa de novo.' }, { status: 401 });
    return NextResponse.json(await carregarEstado(sessao), { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('Mesa WWE, estado:', (e as Error).message);
    return NextResponse.json({ error: 'Não foi possível atualizar a mesa.' }, { status: 503 });
  }
}
