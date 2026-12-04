import { NextResponse } from 'next/server';
import { cookieOptions, WWE_COOKIE } from '@/lib/wwe/sessao';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(WWE_COOKIE, '', cookieOptions(0));
  return res;
}
