import type { Metadata } from 'next';
import { FlaskConical } from 'lucide-react';
import { comingSoon, platformLabel } from '@/content/products';
import { PageHero } from '@/components/PageHero';
import { NotifyForm } from '@/components/AccessClient';
import { plain } from '@/components/Accent';

export const metadata: Metadata = { title: 'Coming soon', description: 'New tools in progress at Workflow Labs. Join the list to hear first.', alternates: { canonical: '/coming-soon' } };

export default function ComingSoonPage() {
  return (
    <>
      <PageHero eyebrow="Coming soon" title="Next from **the lab**." lede="New plugins and tools are always in progress. Join the list and we'll email you once when each one ships. No spam." />
      <section className="pb-20">
        <div className="container-x grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {comingSoon.map((c, i) => (
            <article key={c.slug} className="reveal card p-7" style={{ ['--i' as string]: i }}>
              <div className="flex items-center justify-between gap-3">
                <span className="badge badge-tint"><span className="dot dot-purple" />Coming soon</span>
                {c.expected && <span className="text-sm text-muted">{c.expected}</span>}
              </div>
              <h2 className="t-3 mt-6 text-[26px]">{c.name}</h2>
              <p className="mt-1 text-sm font-semibold text-purple">{platformLabel[c.platform]}</p>
              <p className="mt-3 text-muted">{plain(c.summary)}</p>
              <div className="mt-6"><NotifyForm slug={c.slug} signedIn={false} /></div>
            </article>
          ))}
          <article className={`reveal relative overflow-hidden rounded-[28px] gradient-fill p-8 text-white shadow-[var(--shadow-purple)] lg:p-10 ${comingSoon.length ? '' : 'md:col-span-2 lg:col-span-3'}`}>
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-purple"><FlaskConical aria-hidden="true" /></span>
            <h2 className="mt-6 font-head text-3xl font-bold tracking-tight">{comingSoon.length ? 'Tell me about anything new' : 'Something new is in the lab.'}</h2>
            <p className="mt-2 max-w-xl text-white/80">One email when a new tool ships. Unsubscribe any time.</p>
            <div className="glass-soft mt-6 max-w-xl rounded-[22px] p-4 text-ink"><NotifyForm slug="" signedIn={false} /></div>
          </article>
        </div>
      </section>
    </>
  );
}
