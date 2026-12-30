'use client';
import Image from 'next/image';
import { useState } from 'react';
import Link from 'next/link';

type Entry = { version: string; date: string; notes: string[]; product: { slug: string; name: string; icon: string } };

export function ChangelogList({ entries }: { entries: Entry[] }) {
  const names = Array.from(new Map(entries.map((e) => [e.product.slug, e.product.name])).entries());
  const [filter, setFilter] = useState('all');
  const shown = entries.filter((e) => filter === 'all' || e.product.slug === filter);
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by product">
        {[['all', 'All products'], ...names].map(([slug, name]) => (
          <button key={slug} aria-pressed={filter === slug} onClick={() => setFilter(slug)} className={`btn btn-sm ${filter === slug ? 'btn-dark' : 'btn-outline border-line text-ink'}`}>{name}</button>
        ))}
      </div>
      <ol className="relative mt-10 grid gap-6 border-l-2 border-tint pl-6 sm:pl-10">
        {shown.map((e) => (
          <li key={e.product.slug + e.version} className="card relative p-7">
            <span className="absolute -left-[33px] top-9 h-4 w-4 rounded-full border-4 border-white bg-purple shadow sm:-left-[49px]" aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/products/${e.product.slug}`} className="flex items-center gap-2 font-head text-lg font-bold tracking-tight hover:text-purple">
                <Image sizes="28px" src={e.product.icon} alt="" width={28} height={28} className="h-7 w-7 rounded-lg" />{e.product.name}
              </Link>
              <span className="badge badge-purple">v{e.version}</span>
              <time className="text-sm text-muted" dateTime={e.date}>{new Date(e.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time>
            </div>
            <ul className="mt-4 grid gap-2">{e.notes.map((n) => <li key={n} className="flex gap-2 text-[15px]"><span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-purple" />{n}</li>)}</ul>
          </li>
        ))}
        {!shown.length && <li className="text-muted">No releases yet.</li>}
      </ol>
    </>
  );
}
