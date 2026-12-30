import type { Metadata } from 'next';
import { availableProducts, comingSoon } from '@/content/products';
import { Orbs } from '@/components/Orbs';
import { ProductsBrowser } from '@/components/ProductsBrowser';

export const metadata: Metadata = {
  title: 'All tools',
  description: 'Every Workflow Labs plugin and tool: PDF Pack, HTML Bridge, MotionBridge and what is coming next.',
  alternates: { canonical: '/products' },
};

export default function ProductsPage() {
  return (
    <>
      <section className="relative overflow-hidden pb-10 pt-36 lg:pt-44">
        <Orbs />
        <div className="container-x relative">
          <span className="reveal eyebrow">Products</span>
          <h1 className="reveal t-1 mt-5">All <span className="accent">tools</span>.</h1>
          <p className="reveal lede mt-5 max-w-2xl">Focused plugins for Figma, with more tools on the way. Sign up once to download any of them.</p>
        </div>
      </section>
      <section className="pb-28">
        <div className="container-x">
          <ProductsBrowser products={availableProducts()} upcoming={comingSoon} />
        </div>
      </section>
    </>
  );
}
