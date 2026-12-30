import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Cpu, Target, ShieldCheck, RefreshCw, UserPlus, Download, MousePointerClick, FlaskConical, ImageIcon } from 'lucide-react';
import { products, comingSoon, priceLabel, platformLabel, type Product } from '@/content/products';
import { Orbs } from '@/components/Orbs';
import { Marquee } from '@/components/Marquee';
import { Ribbon } from '@/components/Ribbon';
import { SectionHeading } from '@/components/SectionHeading';
import { Accent, plain } from '@/components/Accent';
import { Icon } from '@/components/Icon';
import { Tilt } from '@/components/Tilt';
import { NotifyForm } from '@/components/AccessClient';
import { DemoFrame } from '@/components/DemoFrame';
import { site } from '@/lib/site';

// The home page presents ONE flagship product in detail: the product marked
// `featured: true` in src/content/products.ts (MotionBridge). Other tools are
// only linked to, never described, on this page.
const flagship: Product = products.find((p) => p.featured) ?? products[0];

const why = [
  { icon: Cpu, title: 'Runs locally', text: 'Your designs are processed on your machine wherever possible.' },
  { icon: Target, title: 'Does one job well', text: 'Each tool solves one real problem, without bloat.' },
  { icon: ShieldCheck, title: 'Respects your file', text: 'Plugins change only what you ask them to.' },
  { icon: RefreshCw, title: 'Keeps improving', text: 'Regular updates and a public changelog.' },
];

const steps = [
  { icon: UserPlus, title: 'Create a free account', text: 'One account for every Workflow Labs tool.' },
  { icon: Download, title: `Download ${flagship.name}`, text: 'Get the latest version from your dashboard.' },
  { icon: MousePointerClick, title: 'Import it into Figma', text: 'Import the manifest once, then start designing.' },
];

/** Flagship visual: the real screenshot when available, otherwise a branded placeholder frame. */
function FlagshipVisual({ priority = false }: { priority?: boolean }) {
  if (flagship.media.screenshot) {
    // Plugin windows are portrait: show the real interface at its own proportions.
    return (
      <div className="relative mx-auto w-full max-w-[400px]">
        <div className="card overflow-hidden rounded-[26px] p-2 shadow-[var(--shadow-purple)]">
          <Image src={flagship.media.screenshot} alt={`The ${flagship.name} plugin window in Figma`} width={425} height={476} priority={priority} sizes="400px" className="w-full rounded-[20px]" />
        </div>
        <div className="glass absolute -bottom-5 -left-6 hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold sm:flex"><span className="dot" />Figma → After Effects</div>
      </div>
    );
  }
  const shot = flagship.media.cover || flagship.media.gallery[0]?.src;
  if (shot) {
    return (
      <div className="card overflow-hidden rounded-[28px] p-2 shadow-[var(--shadow-purple)]">
        <Image src={shot} alt={`${flagship.name} in Figma`} width={1920} height={1080} priority={priority} sizes="(min-width: 1024px) 45vw, 100vw" className="w-full rounded-[22px]" />
      </div>
    );
  }
  return (
    <div className="card relative overflow-hidden rounded-[28px] p-6 shadow-[var(--shadow-purple)]" data-placeholder="flagship-screenshot">
      <div className="flex items-center gap-3">
        <Image src={flagship.media.icon} alt="" width={48} height={48} className="h-12 w-12 rounded-2xl" />
        <div>
          <p className="font-head text-xl font-bold tracking-tight">{flagship.name}</p>
          <p className="text-sm text-muted">{platformLabel[flagship.platform]} · {priceLabel(flagship)}</p>
        </div>
      </div>
      <div className="mt-6 grid aspect-[4/3] place-items-center rounded-[20px] border-2 border-dashed border-[#d9cff5] bg-soft text-center">
        <div className="px-6">
          <ImageIcon className="mx-auto h-10 w-10 text-purple" aria-hidden="true" />
          <p className="mt-3 font-semibold">{flagship.name} screenshot</p>
          <p className="mt-1 text-sm text-muted">Add it as media.screenshot in products.ts</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const free = flagship.price.type === 'free';
  const cta = free ? 'Download free' : `Buy — ${priceLabel(flagship)}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: site.url, email: site.email, logo: `${site.url}/brand/mark.svg` }) }}
      />

      {/* Hero — introduces Workflow Labs and puts the flagship forward */}
      <section className="relative overflow-hidden pb-20 pt-36 lg:pb-28 lg:pt-44">
        <Orbs />
        <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Link href={`/products/${flagship.slug}`} className="reveal glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-semibold hover:text-purple">
              <span className="dot" />
              Meet {flagship.name}{free ? ' — free for Figma' : ''}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="reveal eyebrow mt-6" style={{ ['--i' as string]: 1 }}>Figma plugins &amp; creative tools</p>
            <h1 className="reveal t-display mt-5" style={{ ['--i' as string]: 2 }}>
              Small tools. <span className="accent">Big workflow wins.</span>
            </h1>
            <p className="reveal lede mt-6 max-w-xl" style={{ ['--i' as string]: 3 }}>
              Workflow Labs makes focused plugins that remove the repetitive parts of design work — so you can spend your time on the work itself.
            </p>
            <div className="reveal mt-9 flex flex-wrap gap-3" style={{ ['--i' as string]: 4 }}>
              <Link href={`/products/${flagship.slug}`} className="btn btn-primary btn-lg">Get {flagship.name} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
              <Link href="/signup" className="btn btn-outline btn-lg">Create free account</Link>
            </div>
          </div>
          <Tilt className="reveal mx-auto w-full max-w-[540px]">
            <div className="rotate-[2deg]"><FlagshipVisual priority /></div>
          </Tilt>
        </div>
      </section>

      <Marquee />

      {/* Flagship — the only product described on this page */}
      <section className="section relative overflow-hidden" id="flagship">
        <Ribbon className="inset-x-0 top-48 h-[560px] w-full" />
        <div className="container-x relative">
          <div className="reveal max-w-3xl">
            <span className="eyebrow">Featured plugin</span>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Image src={flagship.media.icon} alt="" width={64} height={64} className="h-16 w-16 rounded-[18px] shadow-[var(--shadow-purple)]" />
              <div className="flex flex-wrap gap-2">
                <span className="badge badge-line">{platformLabel[flagship.platform]}</span>
                <span className={`badge ${free ? 'badge-green' : 'badge-tint'}`}>{priceLabel(flagship)}</span>
                {flagship.version && !flagship.placeholder && <span className="badge badge-line">v{flagship.version}</span>}
              </div>
            </div>
            <h2 className="t-1 mt-6">{flagship.name}</h2>
            <p className="mt-3 font-head text-[clamp(22px,2.4vw,30px)] font-bold leading-tight tracking-[-0.03em]"><Accent text={flagship.tagline} /></p>
            <p className="lede mt-4">{plain(flagship.description)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/products/${flagship.slug}`} className="btn btn-primary btn-lg">{cta}</Link>
              <Link href={`/products/${flagship.slug}`} className="btn btn-outline btn-lg">Learn more</Link>
            </div>
          </div>

          <div className="product-grid mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {flagship.features.slice(0, 4).map((f, i) => (
              <div key={f.title + i} className="reveal card card-hover p-7" style={{ ['--i' as string]: i }}>
                <span className="icon-box"><Icon name={f.icon} /></span>
                <h3 className="t-3 mt-6">{f.title}</h3>
                <p className="mt-2 text-muted">{f.text}</p>
              </div>
            ))}
          </div>

          {flagship.media.demo && (
            <div className="reveal mt-16">
              <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div><span className="eyebrow">Live demo</span><h3 className="t-2 mt-5">Watch a <span className="accent">transfer</span>.</h3></div>
                <p className="max-w-md text-muted">The middle window is the real {flagship.name} interface. Press play — nothing is installed.</p>
              </div>
              <DemoFrame src={flagship.media.demo} title={`${flagship.name} live demo`} />
            </div>
          )}

          {flagship.steps.length > 0 && (
            <ol className="reveal card mt-6 grid gap-6 p-7 md:grid-cols-3">
              {flagship.steps.slice(0, 3).map((s, i) => (
                <li key={i} className="flex items-center gap-4">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-full gradient-fill font-head font-bold text-white">{i + 1}</span>
                  <span className="text-[15px]">{s}</span>
                </li>
              ))}
            </ol>
          )}

          <p className="reveal mt-10 text-center text-muted">
            Looking for something else? <Link href="/products" className="link inline-flex items-center gap-1">See all Workflow Labs tools <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </p>
        </div>
      </section>

      {/* Why */}
      <section className="section section-soft">
        <div className="container-x">
          <SectionHeading eyebrow="Why us" title="Built the way **designers work**." />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((w, i) => (
              <div key={w.title} className="reveal card card-hover p-7" style={{ ['--i' as string]: i }}>
                <span className="icon-box"><w.icon aria-hidden="true" /></span>
                <h3 className="t-3 mt-6">{w.title}</h3>
                <p className="mt-2 text-muted">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="From sign-up to **designing** in minutes." center />
          <ol className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="reveal card relative p-8" style={{ ['--i' as string]: i }}>
                <span className="font-head text-6xl font-bold tracking-tighter text-tint">0{i + 1}</span>
                <span className="icon-box absolute right-8 top-8"><s.icon aria-hidden="true" /></span>
                <h3 className="t-3 mt-4">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Coming soon */}
      <section className="section section-soft">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Coming soon" title="Next from **the lab**." lede="New plugins and desktop software are in progress. Be the first to try them." />
            <Link href="/coming-soon" className="link reveal inline-flex items-center gap-1.5">See everything coming <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {comingSoon.map((c, i) => (
              <div key={c.slug} className="reveal card p-7" style={{ ['--i' as string]: i }}>
                <div className="flex items-center justify-between gap-3">
                  <span className="badge badge-tint"><span className="dot dot-purple" />Coming soon</span>
                  {c.expected && <span className="text-sm text-muted">{c.expected}</span>}
                </div>
                <h3 className="t-3 mt-6 text-[26px]">{c.name}</h3>
                <p className="mt-1 text-sm font-semibold text-purple">{platformLabel[c.platform]}</p>
                <p className="mt-3 text-muted">{plain(c.summary)}</p>
                <div className="mt-6"><NotifyForm slug={c.slug} signedIn={false} compact /></div>
              </div>
            ))}
            <div className={`reveal relative overflow-hidden rounded-[28px] gradient-fill p-8 text-white shadow-[var(--shadow-purple)] ${comingSoon.length ? 'lg:col-span-2' : 'md:col-span-2 lg:col-span-3 lg:p-12'}`}>
              <div className="flex items-start gap-5">
                <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-white text-purple"><FlaskConical aria-hidden="true" /></span>
                <div>
                  <h3 className="font-head text-3xl font-bold tracking-tight">More is in the lab.</h3>
                  <p className="mt-2 text-white/80">Join the list and we&apos;ll email you once when something new ships. No spam.</p>
                </div>
              </div>
              <div className="glass-soft mt-6 max-w-xl rounded-[22px] p-4 text-ink"><NotifyForm slug="" signedIn={false} compact /></div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-28 lg:py-36">
        <Orbs grid={false} />
        <div className="container-x relative text-center">
          <h2 className="reveal t-1 mx-auto max-w-4xl">Ready to <span className="accent">speed up</span> your workflow?</h2>
          <p className="reveal lede mx-auto mt-5 max-w-xl">Get {flagship.name} with one free account.</p>
          <div className="reveal mt-10 flex flex-wrap justify-center gap-3">
            <Link href={`/products/${flagship.slug}`} className="btn btn-primary btn-lg">Get {flagship.name}</Link>
            <Link href="/signup" className="btn btn-outline btn-lg">Create free account</Link>
          </div>
        </div>
      </section>
    </>
  );
}
