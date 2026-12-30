'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { Product } from '@/content/products';
import { plain } from './Accent';
import { ProductCard } from './ProductCard';

type Upcoming = Pick<Product, 'slug' | 'name' | 'summary' | 'platform' | 'expected'>;
const filters = ['All', 'Free', 'Paid', 'Coming soon'] as const;

/** Client-side filter pills and instant search over the product data. */
export function ProductsBrowser({ products, upcoming }: { products: Product[]; upcoming: Upcoming[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [q, setQ] = useState('');
  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    const match = (name: string, summary: string) => !query || `${name} ${plain(summary)}`.toLowerCase().includes(query);
    const live = products.filter((p) => match(p.name, p.summary) && (filter === 'All' || (filter === 'Free' && p.price.type === 'free') || (filter === 'Paid' && p.price.type === 'paid')));
    const soon = filter === 'All' || filter === 'Coming soon' ? upcoming.filter((u) => match(u.name, u.summary)) : [];
    return { live: filter === 'Coming soon' ? [] : live, soon };
  }, [products, upcoming, filter, q]);

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter products">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`btn btn-sm ${filter === f ? 'btn-dark' : 'btn-outline border-line text-ink'}`}>{f}</button>
          ))}
        </div>
        <label className="relative block md:w-80">
          <span className="sr-only">Search tools</span>
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools" className="input pl-12" />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">{items.live.length + items.soon.length} tools shown</p>
      <div className="product-grid mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.live.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
        {items.soon.map((u) => (
          <article key={u.slug} className="card flex flex-col p-7 opacity-80">
            <span className="badge badge-tint self-start"><span className="dot dot-purple" />Coming soon</span>
            <h2 className="t-3 mt-6 text-[26px]">{u.name}</h2>
            <p className="mt-2 text-muted">{plain(u.summary)}</p>
            <Link href="/coming-soon" className="btn btn-outline btn-sm mt-6 self-start">Notify me</Link>
          </article>
        ))}
      </div>
      {!items.live.length && !items.soon.length && (
        <div className="card mt-10 p-12 text-center">
          <p className="t-3">No tools match that search.</p>
          <p className="mt-2 text-muted">Try another word, or <button className="link" onClick={() => { setQ(''); setFilter('All'); }}>show all tools</button>.</p>
        </div>
      )}
    </>
  );
}
