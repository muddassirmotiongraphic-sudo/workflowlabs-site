import { Orbs } from './Orbs';
import { Accent } from './Accent';

export function PageHero({ eyebrow, title, lede, children }: { eyebrow: string; title: string; lede?: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-14 pt-36 lg:pb-20 lg:pt-44">
      <Orbs />
      <div className="container-x relative">
        <span className="reveal eyebrow">{eyebrow}</span>
        <h1 className="reveal t-1 mt-5 max-w-4xl"><Accent text={title} /></h1>
        {lede && <p className="reveal lede mt-5 max-w-2xl">{lede}</p>}
        {children}
      </div>
    </section>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} lede={`Last updated ${updated}.`} />
      <section className="pb-28">
        <div className="container-x">
          {process.env.NODE_ENV !== 'production' && <div className="notice notice-info mb-10 max-w-3xl">Template — have this reviewed by a qualified professional before publishing. (This note only shows in development.)</div>}
          <article className="prose-legal max-w-3xl">{children}</article>
        </div>
      </section>
    </>
  );
}
