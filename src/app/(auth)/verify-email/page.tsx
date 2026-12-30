import type { Metadata } from 'next';
import { MailCheck } from 'lucide-react';
import { AuthShell } from '@/components/AuthShell';
import { ResendForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Check your inbox', robots: { index: false } };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const email = (await searchParams).email || '';
  return (
    <AuthShell title="Check your **inbox**">
      <div className="grid gap-5 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl gradient-fill text-white shadow-[var(--shadow-purple)]"><MailCheck aria-hidden="true" /></span>
        <p>We sent a verification link to <strong>{email || 'your email'}</strong>. Click it to activate your account and start downloading.</p>
        <p className="text-sm text-muted">Can&apos;t find it? Check your spam folder, or send it again.</p>
        {email && <ResendForm email={email} />}
      </div>
    </AuthShell>
  );
}
