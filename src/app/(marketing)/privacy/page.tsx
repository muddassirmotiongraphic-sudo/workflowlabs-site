import type { Metadata } from 'next';
import { LegalPage } from '@/components/PageHero';

export const metadata: Metadata = { title: 'Privacy policy', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy **policy**" updated="1 December 2026">
      <p>This policy explains what Workflow Labs (&quot;we&quot;) collects when you use workflowlabs.store and our plugins, why, and the choices you have. Questions: <a href="mailto:hello@workflowlabs.store">hello@workflowlabs.store</a>.</p>
      <h2>What we collect on the website</h2>
      <ul>
        <li><strong>Account data:</strong> your email address, optional name, email-preference setting and a securely hashed password (or your Google sign-in). Authentication is handled by Supabase.</li>
        <li><strong>Purchases:</strong> order number, product, amount, currency and receipt link. Payments are processed by Lemon Squeezy, our merchant of record; your card details never reach us.</li>
        <li><strong>Downloads:</strong> which product and version you downloaded, when, and a one-way salted hash of your IP address (never the IP itself), to prevent abuse.</li>
        <li><strong>Waitlist:</strong> your email address and the product you asked to hear about.</li>
        <li><strong>Contact messages:</strong> your name, email and message, delivered to us by email.</li>
        <li><strong>Analytics:</strong> cookie-free, aggregated page statistics through Vercel Web Analytics. No advertising or cross-site tracking.</li>
      </ul>
      <h2>Cookies</h2>
      <p>We only use cookies that are needed to keep you signed in. We do not use advertising or tracking cookies.</p>
      <h2>What our plugins do with your designs</h2>
      <ul>
        <li><strong>PDF Pack</strong> works entirely inside Figma and has no network access. Your designs are never sent anywhere.</li>
        <li><strong>HTML Bridge</strong> processes your HTML inside Figma. It only loads fonts, stylesheets and images that your own HTML references, from wherever they are hosted. Nothing is uploaded to Workflow Labs.</li>
        <li><strong>MotionBridge</strong> sends your design from Figma to a bridge app running on your own computer, which passes it to After Effects or Illustrator. Nothing is uploaded to Workflow Labs.</li>
      </ul>
      <h2>Service providers</h2>
      <p>Supabase (accounts, database, file storage), Lemon Squeezy (payments, tax, receipts), Resend (email delivery) and Vercel (hosting and analytics). Each processes data only to provide its service to us.</p>
      <h2>How long we keep data</h2>
      <p>Account data is kept until you delete your account. Download logs are kept for 24 months. Order records are kept as long as tax law requires, without a link to a deleted account. Waitlist entries are kept until you unsubscribe or the product ships.</p>
      <h2>Your rights</h2>
      <p>You can view and update your details in Settings, delete your account at any time, unsubscribe from emails, and ask us for a copy of your data or to correct or delete it by emailing <a href="mailto:hello@workflowlabs.store">hello@workflowlabs.store</a>. Depending on where you live (for example under the GDPR), you may also have the right to complain to your data-protection authority.</p>
      <h2>Changes</h2>
      <p>We will update this page and the date above if this policy changes. Significant changes will be emailed to account holders.</p>
    </LegalPage>
  );
}
