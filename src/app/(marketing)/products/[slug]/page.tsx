import Image from 'next/image';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ArrowRight, Mail } from 'lucide-react';
import { products, getProduct, availableProducts, priceLabel, platformLabel } from '@/content/products';
import { Orbs } from '@/components/Orbs';
import { Accent, plain } from '@/components/Accent';
import { Icon } from '@/components/Icon';
import { Gallery } from '@/components/Gallery';
import { DemoFrame } from '@/components/DemoFrame';
import { Faq } from '@/components/Faq';
import { InstallSteps } from '@/components/InstallSteps';
import { AccessButton } from '@/components/AccessButton';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeading } from '@/components/SectionHeading';
import { Notice } from '@/components/Form';
import { site } from '@/lib/site';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ buy?: string }> };

export function generateStaticParams() {
  return products.filter((p) => p.status !== 'coming-soon').map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const image = p.media.cover || p.media.gallery[0]?.src;
  return {
    title: `${p.name} — ${plain(p.summary).replace(/\.$/, '')}`,
    description: plain(p.description).slice(0, 158),
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: `${p.name} | Workflow Labs`, description: plain(p.summary), images: image ? [{ url: image, width: 1920, height: 1080 }] : undefined },
    robots: p.placeholder ? { index: false } : undefined,
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || product.status === 'coming-soon') notFound();
  const autoBuy = (await searchParams).buy === '1';
  const others = availableProducts().filter((p) => p.slug !== product.slug);
  const free = product.price.type === 'free';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name,
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Figma',
    description: plain(product.summary),
    url: `${site.url}/products/${product.slug}`,
    softwareVersion: product.version,
    offers: { '@type': 'Offer', price: free ? '0' : String(product.price.type === 'paid' ? product.price.amount : 0), priceCurrency: 'USD' },
  };

  return (
    <>
      {!product.placeholder && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}

      <section className="relative overflow-hidden pb-16 pt-32 lg:pb-24 lg:pt-40">
        <Orbs />
        <div className="container-x relative">
          <nav aria-label="Breadcrumb" className="reveal flex items-center gap-1.5 text-sm text-muted">
            <Link href="/products" className="hover:text-purple">Products</Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span aria-current="page" className="text-ink">{product.name}</span>
          </nav>
          {product.placeholder && process.env.NODE_ENV !== 'production' && (
            <div className="mt-6 max-w-2xl"><Notice tone="info">This page still uses placeholder text. Add the real MotionBridge content in <code>src/content/products.ts</code>.</Notice></div>
          )}
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <div className="reveal flex items-center gap-4">
                <Image sizes="(min-width: 1024px) 40vw, 100vw" src={product.media.icon} alt="" width={72} height={72} className="h-[72px] w-[72px] rounded-[20px] shadow-[var(--shadow-purple)]" />
                <div className="flex flex-wrap gap-2">
                  <span className="badge badge-green"><span className="dot" />Available</span>
                  <span className="badge badge-line">{platformLabel[product.platform]}</span>
                  <span className={`badge ${free ? 'badge-green' : 'badge-purple'}`}>{priceLabel(product)}{free ? '' : ' · one-time'}</span>
                  {product.version && <span className="badge badge-line">v{product.version}</span>}
                </div>
              </div>
              <h1 className="reveal t-1 mt-7">{product.name}</h1>
              <p className="reveal mt-4 font-head text-[clamp(24px,2.6vw,34px)] font-bold leading-tight tracking-[-0.03em]"><Accent text={product.tagline} /></p>
              <p className="reveal lede mt-5 max-w-xl">{product.description}</p>
              <div className="reveal mt-9 flex max-w-md flex-col gap-3">
                <AccessButton product={product} autoBuy={autoBuy} />
                <p className="text-sm text-muted">Works in the Figma desktop app (Windows and macOS).{!free && ' USD, one-time payment. Taxes calculated at checkout.'}</p>
              </div>
            </div>
            {product.media.screenshot && (
              <div className="reveal relative mx-auto w-full max-w-[380px]">
                <div className="card rotate-[2deg] overflow-hidden rounded-[26px] p-2 shadow-[var(--shadow-purple)]">
                  <Image sizes="(min-width: 1024px) 40vw, 100vw" src={product.media.screenshot} alt={`${product.name} plugin window in Figma`} width={380} height={560} className="w-full rounded-[20px]" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {product.media.demo && (
        <section className="pb-20 lg:pb-28" id="demo">
          <div className="container-x">
            <div className="reveal mb-10 max-w-3xl">
              <span className="eyebrow">Live demo</span>
              <h2 className="t-2 mt-5">Try it <span className="accent">right here</span>.</h2>
              <p className="lede mt-4">Press play to watch a transfer. The plugin window is the real {product.name} interface — you can click its buttons yourself. Nothing is installed.</p>
            </div>
            <div className="reveal"><DemoFrame src={product.media.demo} title={`${product.name} live demo`} /></div>
          </div>
        </section>
      )}

      {product.media.gallery.length > 0 && (
        <section className="pb-20 lg:pb-28">
          <div className="container-x reveal"><Gallery images={product.media.gallery} name={product.name} /></div>
        </section>
      )}

      <section className="section section-soft">
        <div className="container-x">
          <SectionHeading eyebrow="Features" title={`What ${product.name} **does for you**.`} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {product.features.map((f, i) => (
              <div key={f.title + i} className="reveal card card-hover p-7" style={{ ['--i' as string]: i % 3 }}>
                <span className="icon-box"><Icon name={f.icon} /></span>
                <h3 className="t-3 mt-6">{f.title}</h3>
                <p className="mt-2 text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="How it works" title="Three steps. **That's it.**" />
            <ol className="mt-10 grid gap-4">
              {product.steps.map((s, i) => (
                <li key={i} className="reveal card flex items-center gap-5 p-5" style={{ ['--i' as string]: i }}>
                  <span className="grid h-12 w-12 flex-none place-items-center rounded-full gradient-fill font-head text-lg font-bold text-white">{i + 1}</span>
                  <span className="text-[17px]">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <SectionHeading eyebrow="Details" title="The **specifics**." />
            <dl className="reveal card mt-10 divide-y divide-line">
              <Row label="Platform" value={`${platformLabel[product.platform]} · Figma desktop app`} />
              <Row label="Price" value={free ? 'Free' : `${priceLabel(product)} USD, one-time`} />
              {product.version && <Row label="Current version" value={product.version} />}
              {product.updatedAt && <Row label="Last updated" value={new Date(product.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} />}
              {product.specs.map((s) => <Row key={s.label} label={s.label} value={s.value} />)}
            </dl>
            {product.limits && (
              <div className="reveal mt-6 rounded-[22px] bg-soft p-6">
                <h3 className="font-head text-lg font-bold tracking-tight">Good to know</h3>
                <ul className="mt-3 grid gap-2 text-[15px] text-muted">
                  {product.limits.map((l) => <li key={l} className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-purple" />{l}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="install">
        <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Install" title={product.install ? 'Set up in **a few minutes**.' : 'Into Figma in **a minute**.'} lede={product.install ? 'Run the installer once; after that it works every time you open Figma.' : 'Downloads come as a ZIP. Import the plugin once and it stays in your Plugins menu.'} />
            <div className="reveal card mt-10 p-7"><InstallSteps name={product.name} steps={product.install} /></div>
          </div>
          <div>
            <SectionHeading eyebrow="FAQ" title="Questions, **answered**." />
            <div className="reveal mt-10"><Faq items={product.faq} /></div>
          </div>
        </div>
      </section>

      {product.changelog.length > 0 && (
        <section className="section">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Latest changes" title="What's **new**." />
              <Link href="/changelog" className="link reveal inline-flex items-center gap-1.5">Full changelog <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
            <div className="mt-10 grid gap-5">
              {product.changelog.slice(0, 3).map((c) => (
                <article key={c.version} className="reveal card p-7">
                  <div className="flex flex-wrap items-center gap-3"><span className="badge badge-purple">v{c.version}</span><time className="text-sm text-muted" dateTime={c.date}>{new Date(c.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time></div>
                  <ul className="mt-4 grid gap-2">{c.notes.map((n) => <li key={n} className="flex gap-2 text-[15px]"><span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-purple" />{n}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="section section-soft">
          <div className="container-x">
            <SectionHeading eyebrow="More tools" title="Other tools **you might like**." />
            <div className="product-grid mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{others.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div>
          </div>
        </section>
      )}

      <section className="py-16">
        <div className="container-x">
          <div className="reveal card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <span className="icon-box"><Mail aria-hidden="true" /></span>
              <div><h2 className="t-3">Questions or a bug?</h2><p className="text-muted">We usually reply within two working days.</p></div>
            </div>
            <div className="flex flex-wrap gap-3"><Link href="/support" className="btn btn-outline">Support</Link><a href={`mailto:${site.email}`} className="btn btn-dark">{site.email}</a></div>
          </div>
        </div>
      </section>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 px-6 py-4 sm:grid-cols-[180px_1fr]">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="text-[15px]">{value}</dd>
    </div>
  );
}
