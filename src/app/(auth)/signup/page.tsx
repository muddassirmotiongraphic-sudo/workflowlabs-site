import type { Metadata } from 'next';
import { AuthShell } from '@/components/AuthShell';
import { SignupForm } from '@/components/AuthForms';
import { safeNext } from '@/lib/safe-next';

export const metadata: Metadata = { title: 'Create your account', robots: { index: false } };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string; buy?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Create your **free account**" lede="One account for every Workflow Labs tool. Free plugins stay free.">
      <SignupForm next={safeNext(sp.next, '/account')} buy={sp.buy === '1'} />
    </AuthShell>
  );
}
