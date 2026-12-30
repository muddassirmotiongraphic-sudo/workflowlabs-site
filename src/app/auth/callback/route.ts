import { NextResponse, type NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { authConfigured } from '@/lib/env';
import { safeNext } from '@/lib/safe-next';

/** Handles email-verification, password-reset and Google sign-in links. */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = safeNext(url.searchParams.get('next'), '/account');
  const buy = url.searchParams.get('buy') === '1' ? `${next.includes('?') ? '&' : '?'}buy=1` : '';
  if (!authConfigured()) return NextResponse.redirect(new URL('/login', req.url));
  const supabase = await supabaseServer();
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as 'signup' | 'recovery' | 'email_change' | 'email' | null;
  let ok = false;
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  if (!ok) return NextResponse.redirect(new URL('/login?error=link', req.url));
  return NextResponse.redirect(new URL(next + buy, req.url));
}
