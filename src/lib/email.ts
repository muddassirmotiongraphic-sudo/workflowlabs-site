import 'server-only';
import { env, emailConfigured } from '@/lib/env';

/** Send an email through Resend. Returns false when email isn't configured or sending fails. */
export async function sendEmail(opts: { to: string; subject: string; text: string; replyTo?: string }): Promise<boolean> {
  if (!emailConfigured()) {
    console.warn('[email] RESEND_API_KEY missing — email not sent:', opts.subject);
    return false;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.emailFrom, to: [opts.to], subject: opts.subject, text: opts.text, reply_to: opts.replyTo }),
  });
  return res.ok;
}
