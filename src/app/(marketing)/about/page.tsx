import type { Metadata } from 'next';
import Link from 'next/link';
import { Cpu, Target, Scale } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { SectionHeading } from '@/components/SectionHeading';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'About', description: 'Workflow Labs is an independent studio making focused tools for designers.', alternates: { canonical: '/about' } };

const principles = [
  { icon: Cpu, title: 'Local first', text: 'Your designs stay on your machine wherever possible. No accounts inside Figma, no uploads.' },
  { icon: Target, title: 'One job, done well', text: 'Each tool solves a single, real problem — and solves it properly.' },
  { icon: Scale, title: 'Honest limits', text: "We say clearly what a tool can't do, so nothing surprises you after you hit Export." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About" title="Tools made by **designers, for designers**." lede={site.tagline} />
      <section className="pb-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="reveal card p-8 lg:p-10">
            <p className="text-lg leading-relaxed">
              Workflow Labs is an independent studio that makes focused tools for designers and motion designers. We started with problems from our own work: getting Figma designs into After Effects, packing frames into one PDF, and turning HTML into editable layers.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Every plugin starts as a fix for a real problem in our own projects. If it saves us time every week, it might save you time too.
            </p>
          </div>
          <div className="reveal card flex flex-col justify-between gap-6 p-8">
            <div>
              <h2 className="t-3">Say hello</h2>
              <p className="mt-2 text-muted">Feedback, ideas for new tools, or a bug to report — we read everything.</p>
            </div>
            <div className="flex flex-wrap gap-3"><Link href="/contact" className="btn btn-primary">Contact us</Link><a href={`mailto:${site.email}`} className="btn btn-outline">{site.email}</a></div>
          </div>
        </div>
      </section>
      <section className="section section-soft">
        <div className="container-x">
          <SectionHeading eyebrow="Principles" title="How we **build**." />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {principles.map((p, i) => (
              <div key={p.title} className="reveal card card-hover p-7" style={{ ['--i' as string]: i }}>
                <span className="icon-box"><p.icon aria-hidden="true" /></span>
                <h3 className="t-3 mt-6">{p.title}</h3>
                <p className="mt-2 text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
