import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';
import { listOrders } from '@/lib/orders';

/* Pedidos pagos pelo site (Mercado Pago), mais recentes primeiro. */

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return unauthorized();
  if (!pool) return NextResponse.json({ error: 'Banco de dados não conectado' }, { status: 500 });

  const sp = new URL(request.url).searchParams;
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '30', 10) || 30));

  try {
    const { orders, total } = await listOrders(limit, (page - 1) * limit);
    return NextResponse.json({ orders, total, page, limit });
  } catch (e) {
    console.error('Admin pedidos:', (e as Error).message);
    return NextResponse.json({ error: 'Erro ao listar pedidos' }, { status: 500 });
  }
}
