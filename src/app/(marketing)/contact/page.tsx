import type { Metadata } from 'next';
import { Mail, Clock } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { ContactForm } from '@/components/ContactForm';
import { availableProducts } from '@/content/products';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact', description: 'Get in touch with Workflow Labs.', alternates: { canonical: '/contact' } };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const topics = ['General', 'Support', 'Billing', ...availableProducts().map((p) => p.name)];
  const topic = (await searchParams).topic;
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's **talk**." lede="Questions, feedback, ideas for new tools — we read every message." />
      <section className="pb-28">
        <div className="container-x grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="reveal card p-8 lg:p-10"><ContactForm topics={topics} initialTopic={topics.includes(topic || '') ? topic : undefined} /></div>
          <aside className="grid content-start gap-6">
            <div className="reveal card p-7"><span className="icon-box"><Mail aria-hidden="true" /></span><h2 className="t-3 mt-5">Email</h2><a href={`mailto:${site.email}`} className="link mt-1 inline-block">{site.email}</a></div>
            <div className="reveal card p-7"><span className="icon-box"><Clock aria-hidden="true" /></span><h2 className="t-3 mt-5">Reply time</h2><p className="mt-1 text-muted">Usually within two working days.</p></div>
          </aside>
        </div>
      </section>
    </>
  );
}
