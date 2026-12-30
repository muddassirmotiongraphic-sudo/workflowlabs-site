import type { Metadata } from 'next';
import { allChangelog } from '@/content/products';
import { PageHero } from '@/components/PageHero';
import { ChangelogList } from '@/components/ChangelogList';

export const metadata: Metadata = { title: 'Changelog', description: 'Every release of every Workflow Labs tool, newest first.', alternates: { canonical: '/changelog', types: { 'application/rss+xml': '/changelog.xml' } } };

export default function ChangelogPage() {
  const entries = allChangelog().map((e) => ({ version: e.version, date: e.date, notes: e.notes, product: { slug: e.product.slug, name: e.product.name, icon: e.product.media.icon } }));
  return (
    <>
      <PageHero eyebrow="Changelog" title="What's **new**." lede="Every release of every tool, newest first.">
        <a href="/changelog.xml" className="link reveal mt-5 inline-block">Subscribe via RSS</a>
      </PageHero>
      <section className="pb-28"><div className="container-x max-w-4xl"><ChangelogList entries={entries} /></div></section>
    </>
  );
}
