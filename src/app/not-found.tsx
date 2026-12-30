import Link from 'next/link';
import { Orbs } from '@/components/Orbs';

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden pt-32 pb-20">
      <Orbs />
      <div className="container-x relative text-center">
        <p className="eyebrow">404</p>
        <h1 className="t-1 mt-5">This page <span className="accent">wandered off</span>.</h1>
        <p className="lede mx-auto mt-5 max-w-lg">The link may be old, or the page has moved.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-primary btn-lg">Back home</Link><Link href="/products" className="btn btn-outline btn-lg">Browse tools</Link></div>
      </div>
    </section>
  );
}
