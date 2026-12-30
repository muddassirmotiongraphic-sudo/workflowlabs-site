// Pure Lemon Squeezy webhook logic, separated from Supabase so it can be unit-tested.
import { productForVariant } from '@/content/products';

export type OrderRecord = {
  lemonOrderId: string;
  userId: string | null;
  email: string;
  productSlug: string;
  amountCents: number;
  currency: string;
  status: 'paid' | 'refunded';
  receiptUrl: string | null;
};

export interface WebhookStore {
  /** Returns false if this event key was already processed. */
  claimEvent(key: string, type: string): Promise<boolean>;
  findUserIdByEmail(email: string): Promise<string | null>;
  upsertOrder(order: OrderRecord): Promise<void>;
  grant(userId: string, productSlug: string, lemonOrderId: string): Promise<void>;
  revokeByOrder(lemonOrderId: string): Promise<void>;
}

export type WebhookResult = { status: number; message: string };

type LemonEvent = {
  meta?: { event_name?: string; custom_data?: { user_id?: string } };
  data?: {
    id?: string | number;
    attributes?: {
      user_email?: string;
      total?: number;
      currency?: string;
      status?: string;
      urls?: { receipt?: string };
      first_order_item?: { variant_id?: number | string };
    };
  };
};

export async function handleLemonEvent(event: LemonEvent, store: WebhookStore, envVars: Record<string, string | undefined> = process.env): Promise<WebhookResult> {
  const name = event.meta?.event_name;
  const orderId = event.data?.id != null ? String(event.data.id) : '';
  const a = event.data?.attributes;
  if (!name || !orderId || !a) return { status: 400, message: 'Malformed event' };
  if (name !== 'order_created' && name !== 'order_refunded') return { status: 200, message: 'Ignored event' };

  // Lemon Squeezy has no event ID in the body, so event name + order ID is the idempotency key.
  if (!(await store.claimEvent(`${name}:${orderId}`, name))) return { status: 200, message: 'Already processed' };

  const variant = a.first_order_item?.variant_id;
  const product = variant != null ? productForVariant(variant, envVars) : undefined;
  if (!product) return { status: 200, message: 'Unknown product variant' };

  const email = (a.user_email || '').toLowerCase();
  let userId = event.meta?.custom_data?.user_id || null;
  if (!userId && email) userId = await store.findUserIdByEmail(email);

  if (name === 'order_refunded' || a.status === 'refunded') {
    await store.upsertOrder({ lemonOrderId: orderId, userId, email, productSlug: product.slug, amountCents: a.total || 0, currency: a.currency || 'USD', status: 'refunded', receiptUrl: a.urls?.receipt || null });
    await store.revokeByOrder(orderId);
    return { status: 200, message: 'Refund recorded' };
  }
  if (a.status !== 'paid') return { status: 200, message: `Order status ${a.status} ignored` };

  await store.upsertOrder({ lemonOrderId: orderId, userId, email, productSlug: product.slug, amountCents: a.total || 0, currency: a.currency || 'USD', status: 'paid', receiptUrl: a.urls?.receipt || null });
  // No account yet: the order is kept and linked when this email signs up (see link_pending_orders in SQL).
  if (userId) await store.grant(userId, product.slug, orderId);
  return { status: 200, message: userId ? 'Access granted' : 'Pending until sign-up' };
}
