import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/viewer';

export const dynamic = 'force-dynamic';

export async function GET() {
  const u = await getSessionUser();
  return NextResponse.json({ user: u ? { name: u.name, email: u.email, isAdmin: u.isAdmin } : null }, { headers: { 'Cache-Control': 'no-store' } });
}
