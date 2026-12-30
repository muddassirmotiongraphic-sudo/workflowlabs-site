import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionUser } from '@/lib/viewer';
import { authConfigured } from '@/lib/env';
import { Orbs } from '@/components/Orbs';
import { AccountNav } from '@/components/AccountNav';
import { ResendForm } from '@/components/AuthForms';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  if (!authConfigured()) {
    return (
      <section className="relative overflow-hidden pb-28 pt-40"><Orbs /><div className="container-x relative max-w-xl text-center">
        <h1 className="t-2">Accounts are <span className="accent">almost ready</span>.</h1>
        <p className="lede mt-4">Connect Supabase (see README) to enable sign-up, downloads and purchases.</p>
        <Link href="/" className="btn btn-primary mt-8">Back home</Link>
      </div></section>
    );
  }
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/account');
  return (
    <section className="relative overflow-hidden pb-28 pt-32 lg:pt-40">
      <Orbs />
      <div className="container-x relative">
        <p className="eyebrow">My account</p>
        <h1 className="t-2 mt-4">Hi{user.name ? `, ${user.name.split(' ')[0]}` : ''}<span className="accent">.</span></h1>
        {!user.verified && (
          <div className="mt-6 grid max-w-2xl gap-3 rounded-[22px] bg-tint p-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <p className="text-[15px] text-purple-deep"><strong>Verify your email to download.</strong> We sent a link to {user.email}.</p>
            <ResendForm email={user.email} />
          </div>
        )}
        <AccountNav isAdmin={user.isAdmin} />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
