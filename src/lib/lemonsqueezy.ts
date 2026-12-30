import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '@/lib/env';

/** Verify Lemon Squeezy's X-Signature header (hex HMAC-SHA256 of the raw body). */
export function verifySignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  const digest = createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(digest, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Create a hosted checkout for one variant. Returns the checkout URL. */
export async function createCheckout(opts: { variantId: string; email: string; userId: string; productSlug: string; redirectUrl: string }) {
  const res = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.api+json',
      'Content-Type': 'application/vnd.api+json',
      Authorization: `Bearer ${env.lemonApiKey}`,
    },
    body: JSON.stringify({
      data: {
        type: 'checkouts',
        attributes: {
          checkout_options: { embed: true },
          checkout_data: { email: opts.email, custom: { user_id: opts.userId, product_slug: opts.productSlug } },
          product_options: { redirect_url: opts.redirectUrl },
        },
        relationships: {
          store: { data: { type: 'stores', id: env.lemonStoreId } },
          variant: { data: { type: 'variants', id: opts.variantId } },
        },
      },
    }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Lemon Squeezy checkout failed (${res.status})`);
  const json = await res.json();
  return json?.data?.attributes?.url as string;
}
