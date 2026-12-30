import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/viewer';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getSessionUser();
  if (!user?.isAdmin) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const { data } = await supabaseAdmin().from('waitlist').select('email,product_slug,created_at').order('created_at');
  const cell = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = ['email,product,joined', ...(data || []).map((w) => [w.email, w.product_slug || 'anything new', w.created_at].map(cell).join(','))].join('\n');
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="waitlist.csv"' } });
}
