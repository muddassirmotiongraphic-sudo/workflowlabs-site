import { NextResponse, type NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/viewer';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  const product = req.nextUrl.searchParams.get('product') || '';
  return NextResponse.json({ owned: Boolean(user?.owned.includes(product)) }, { headers: { 'Cache-Control': 'no-store' } });
}
