import type { Metadata } from 'next';
import { LegalPage } from '@/components/PageHero';

export const metadata: Metadata = { title: 'Software licence', alternates: { canonical: '/license' } };

export default function License() {
  return (
    <LegalPage title="Software **licence**" updated="1 December 2026">
      <p>This licence covers every plugin and tool you download from workflowlabs.store.</p>
      <h2>What you can do</h2>
      <ul>
        <li>Install and use the tool on your own devices, for personal and commercial design work.</li>
        <li>Use everything you create with the tool however you like — your designs and exported files are yours.</li>
        <li>Paid products: one licence covers one person. Teams need one purchase per person who uses the tool.</li>
      </ul>
      <h2>What you can&apos;t do</h2>
      <ul>
        <li>Share, upload, resell or redistribute the plugin files, or publish them as your own plugin.</li>
        <li>Remove copyright notices, or modify and redistribute the tool.</li>
        <li>Use your licence for more people than you paid for.</li>
      </ul>
      <h2>Updates</h2>
      <p>Paid purchases include all updates within the same major version (for example every 1.x release).</p>
      <h2>Ownership</h2>
      <p>Workflow Labs keeps all rights in the tools. This licence ends if you break it or your purchase is refunded.</p>
    </LegalPage>
  );
}
