import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/** Refreshes the Supabase session cookie and protects /account and /admin. */
export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  if (!data.user && (path.startsWith('/account') || path.startsWith('/admin'))) {
    const login = new URL('/login', req.url);
    login.searchParams.set('next', path);
    return NextResponse.redirect(login);
  }
  return res;
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*', '/api/download/:path*', '/api/me', '/api/entitlement', '/auth/:path*', '/products/:path*'],
};
