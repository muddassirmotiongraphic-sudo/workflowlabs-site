import { Orbs } from './Orbs';
import { Accent } from './Accent';
import { Notice } from './Form';
import { authConfigured } from '@/lib/env';

export function AuthShell({ title, lede, children }: { title: string; lede?: string; children: React.ReactNode }) {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-32">
      <Orbs />
      <div className="container-x relative">
        <div className="mx-auto w-full max-w-[460px]">
          <h1 className="t-2 text-center"><Accent text={title} /></h1>
          {lede && <p className="mt-3 text-center text-muted">{lede}</p>}
          <div className="glass mt-8 rounded-[28px] p-6 sm:p-8">
            {!authConfigured() && <div className="mb-5"><Notice tone="info">Accounts aren&apos;t connected yet (Supabase keys missing). Forms are shown for preview.</Notice></div>}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
