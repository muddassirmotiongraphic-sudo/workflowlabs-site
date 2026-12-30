import { NextResponse, type NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authConfigured } from '@/lib/env';

export async function POST(req: NextRequest) {
  if (authConfigured()) await (await supabaseServer()).auth.signOut();
  return NextResponse.redirect(new URL('/', req.url), { status: 303 });
}
