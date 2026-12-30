import type { Metadata } from 'next';
import { AuthShell } from '@/components/AuthShell';
import { LoginForm } from '@/components/AuthForms';
import { safeNext } from '@/lib/safe-next';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

const notices: Record<string, string> = { verified: 'Email verified. Sign in to continue.', reset: 'Password updated. Sign in with your new password.' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; buy?: string; notice?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Welcome **back**" lede="Sign in to download your plugins.">
      <LoginForm next={safeNext(sp.next, '/account')} buy={sp.buy === '1'} notice={sp.notice ? notices[sp.notice] : undefined} error={sp.error === 'link' ? 'That link has expired or was already used. Sign in, or request a new one.' : undefined} />
    </AuthShell>
  );
}
