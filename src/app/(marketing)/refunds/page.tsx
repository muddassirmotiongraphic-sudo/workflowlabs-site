import type { Metadata } from 'next';
import { LegalPage } from '@/components/PageHero';

export const metadata: Metadata = { title: 'Refund policy', alternates: { canonical: '/refunds' } };

export default function Refunds() {
  return (
    <LegalPage title="Refund **policy**" updated="1 December 2026">
      <h2>14-day refunds</h2>
      <p>If a paid tool doesn&apos;t work for you, email <a href="mailto:hello@workflowlabs.store">hello@workflowlabs.store</a> within 14 days of purchase with your order number and we&apos;ll refund you in full. No long forms.</p>
      <h2>How refunds are paid</h2>
      <p>Refunds are issued by Lemon Squeezy to your original payment method. They usually appear within 5–10 working days, depending on your bank.</p>
      <h2>Access after a refund</h2>
      <p>A refund removes access to the paid download, and the licence ends. Please delete the plugin files.</p>
      <h2>Your legal rights</h2>
      <p>This policy doesn&apos;t affect any rights you have under consumer law where you live.</p>
    </LegalPage>
  );
}
