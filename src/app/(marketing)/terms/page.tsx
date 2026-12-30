import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/PageHero';

export const metadata: Metadata = { title: 'Terms of use', alternates: { canonical: '/terms' } };

export default function Terms() {
  return (
    <LegalPage title="Terms of **use**" updated="1 December 2026">
      <p>These terms apply when you use workflowlabs.store and download or use Workflow Labs tools. By creating an account you agree to them.</p>
      <h2>Your account</h2>
      <ul>
        <li>You must give a valid email address and keep your password secure. You are responsible for activity on your account.</li>
        <li>One account per person. Do not share your account or downloads.</li>
        <li>We may suspend accounts that abuse the service, attempt to bypass download protections or break these terms.</li>
      </ul>
      <h2>Using our tools</h2>
      <p>Your use of each tool is governed by our <Link href="/license">software licence</Link>. Free tools are free to use for personal and commercial design work.</p>
      <h2>Purchases</h2>
      <p>Paid products are sold by our reseller Lemon Squeezy, which acts as merchant of record and handles payment, tax and receipts. Prices are in US dollars; taxes are calculated at checkout. See our <Link href="/refunds">refund policy</Link>.</p>
      <h2>Acceptable use</h2>
      <p>Don&apos;t attack, overload or scrape the site, resell or redistribute our plugin files, or use the tools to break the law or infringe anyone&apos;s rights.</p>
      <h2>Disclaimer</h2>
      <p>Our tools are provided &quot;as is&quot;. We work hard to make them reliable, but we can&apos;t guarantee they will be error-free or suit every file. Always keep a copy of important work. To the extent the law allows, our total liability is limited to the amount you paid for the product concerned.</p>
      <h2>Trademarks</h2>
      <p>Figma is a trademark of Figma, Inc. Workflow Labs is not affiliated with or endorsed by Figma.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the country where Workflow Labs is based. Questions: <a href="mailto:hello@workflowlabs.store">hello@workflowlabs.store</a>.</p>
    </LegalPage>
  );
}
