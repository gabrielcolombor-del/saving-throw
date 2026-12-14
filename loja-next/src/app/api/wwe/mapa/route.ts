import { NextResponse } from 'next/server';
import { readCookie } from '@/lib/auth';
import { lerMapa } from '@/lib/wwe/mesa';
import { lerSessao, WWE_COOKIE } from '@/lib/wwe/sessao';

/** Mapa do grupo. Fica fora do estado da mesa para não viajar a cada atualização. */
export async function GET(request: Request) {
  const sessao = await lerSessao(readCookie(request, WWE_COOKIE));
  if (!sessao) return NextResponse.json({ error: 'Entre na mesa de novo.' }, { status: 401 });
  const imagem = await lerMapa();
  const m = imagem?.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) return new NextResponse(null, { status: 404 });
  // A URL leva a versão (?v=), então o navegador pode guardar a imagem.
  return new NextResponse(Buffer.from(m[2], 'base64'), {
    headers: { 'Content-Type': m[1], 'Cache-Control': 'private, max-age=31536000, immutable' },
  });
}
