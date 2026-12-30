import type { Metadata } from 'next';
import Link from 'next/link';
import { Bug } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { SectionHeading } from '@/components/SectionHeading';
import { InstallSteps } from '@/components/InstallSteps';
import { Faq } from '@/components/Faq';
import { availableProducts } from '@/content/products';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Support', description: 'Install guide, account and billing help, and answers to common questions.', alternates: { canonical: '/support' } };

const general = [
  { q: 'Do I need an account?', a: 'Yes — a free account lets you download every tool, get updates and see your purchases in one place.' },
  { q: 'Which Figma apps are supported?', a: 'Downloaded plugins are imported through the Figma desktop app (Windows and macOS). Once imported, they run in Figma Design.' },
  { q: 'How do I update a plugin?', a: 'Download the latest version from My plugins, replace the contents of your plugin folder and reopen the plugin. Your dashboard highlights new versions.' },
];
const account = [
  { q: "My verification email didn't arrive", a: 'Check your spam folder, then use "Resend verification email" on your dashboard. It can take a couple of minutes.' },
  { q: 'I forgot my password', a: 'Use "Forgot password" on the sign-in page and we will email you a reset link.' },
  { q: 'Can I sign in with Google?', a: 'Yes. If you signed up with Google, always use "Continue with Google" to sign in.' },
  { q: 'How do I delete my account?', a: 'Go to Settings → Delete my account. Purchase records are kept anonymously for tax purposes.' },
];
const billing = [
  { q: 'Who processes payments?', a: 'Lemon Squeezy, our reseller and merchant of record. Your card details never reach Workflow Labs.' },
  { q: 'Where is my receipt or VAT invoice?', a: 'Receipts are emailed after purchase and listed under Purchases. Use the customer portal link there to download invoices.' },
  { q: 'Can I get a refund?', a: 'Yes — see the refund policy. Refunds remove access to the paid download.' },
];

export default function SupportPage() {
  return (
    <>
      <PageHero eyebrow="Support" title="How can we **help**?" lede="Install guides, account help and answers to the most common questions." />
      <section className="pb-20" id="install">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div><SectionHeading eyebrow="Install guide" title="Import a plugin into **Figma**." lede="Every download is a ZIP containing a manifest.json. You only import it once." /></div>
          <div className="reveal card p-8"><InstallSteps /></div>
        </div>
      </section>
      <section className="section section-soft">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <Group title="General" items={general} />
          <Group title="Account" items={account} />
          <Group title="Billing" items={billing} />
          {availableProducts().filter((p) => !p.placeholder).map((p) => <Group key={p.slug} title={p.name} items={p.faq} />)}
        </div>
      </section>
      <section className="py-20">
        <div className="container-x">
          <div className="reveal card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
            <div className="flex items-center gap-4"><span className="icon-box"><Bug aria-hidden="true" /></span><div><h2 className="t-3">Report a bug</h2><p className="text-muted">Tell us the plugin, its version and what happened.</p></div></div>
            <div className="flex flex-wrap gap-3"><Link href="/contact?topic=Support" className="btn btn-primary">Report a bug</Link><a href={`mailto:${site.email}`} className="btn btn-outline">{site.email}</a></div>
          </div>
        </div>
      </section>
    </>
  );
}

function Group({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <div className="reveal">
      <h2 className="font-head text-2xl font-bold tracking-tight">{title}</h2>
      <div className="mt-5"><Faq items={items} /></div>
    </div>
  );
}
