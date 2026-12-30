import 'server-only';
import { cache } from 'react';
import { authConfigured } from '@/lib/env';
import { supabaseServer } from '@/lib/supabase/server';
import type { Viewer } from '@/lib/access';

export type SessionUser = { id: string; email: string; name: string; verified: boolean; isAdmin: boolean; owned: string[] };

/** The signed-in user (or null), with the products they own. Cached per request. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (!authConfigured()) return null;
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const [{ data: profile }, { data: ents }] = await Promise.all([
    supabase.from('profiles').select('name,is_admin').eq('id', user.id).maybeSingle(),
    supabase.from('entitlements').select('product_slug').eq('user_id', user.id).eq('status', 'active'),
  ]);
  return {
    id: user.id,
    email: user.email || '',
    name: profile?.name || (user.user_metadata?.name as string) || '',
    verified: Boolean(user.email_confirmed_at),
    isAdmin: Boolean(profile?.is_admin),
    owned: (ents || []).map((e) => e.product_slug as string),
  };
});

export function toViewer(user: SessionUser | null): Viewer {
  if (!user) return { signedIn: false };
  return { signedIn: true, verified: user.verified, owns: (slug) => user.owned.includes(slug) };
}
