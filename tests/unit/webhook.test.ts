import { describe, it, expect, beforeEach } from 'vitest';
import { createHmac } from 'node:crypto';
import { handleLemonEvent, type WebhookStore, type OrderRecord } from '@/lib/webhook';
import { verifySignature } from '@/lib/lemonsqueezy';

const env = { LEMONSQUEEZY_VARIANT_HTML_BRIDGE: '555' };

function memoryStore(users: Record<string, string> = {}) {
  const events = new Set<string>();
  const orders = new Map<string, OrderRecord>();
  const ents = new Map<string, { slug: string; order: string; status: string }>();
  const store: WebhookStore = {
    async claimEvent(k) { if (events.has(k)) return false; events.add(k); return true; },
    async findUserIdByEmail(e) { return users[e] || null; },
    async upsertOrder(o) { orders.set(o.lemonOrderId, o); },
    async grant(u, slug, order) { ents.set(`${u}:${slug}`, { slug, order, status: 'active' }); },
    async revokeByOrder(order) { for (const e of ents.values()) if (e.order === order) e.status = 'revoked'; },
  };
  return { store, orders, ents };
}

const order = (name: string, over: Record<string, unknown> = {}, userId?: string) => ({
  meta: { event_name: name, custom_data: userId ? { user_id: userId } : {} },
  data: { id: 42, attributes: { user_email: 'Buyer@Example.com', total: 2900, currency: 'USD', status: 'paid', urls: { receipt: 'https://r' }, first_order_item: { variant_id: 555 }, ...over } },
});

describe('Lemon Squeezy webhook', () => {
  let m: ReturnType<typeof memoryStore>;
  beforeEach(() => { m = memoryStore({ 'buyer@example.com': 'user-by-email' }); });

  it('order_created grants access to the user in custom data', async () => {
    const r = await handleLemonEvent(order('order_created', {}, 'user-1'), m.store, env);
    expect(r).toEqual({ status: 200, message: 'Access granted' });
    expect(m.ents.get('user-1:html-bridge')?.status).toBe('active');
    expect(m.orders.get('42')).toMatchObject({ productSlug: 'html-bridge', amountCents: 2900, status: 'paid', email: 'buyer@example.com' });
  });
  it('falls back to matching the buyer by email', async () => {
    await handleLemonEvent(order('order_created'), m.store, env);
    expect(m.ents.get('user-by-email:html-bridge')?.status).toBe('active');
  });
  it('keeps the order pending when no account exists yet', async () => {
    const empty = memoryStore();
    const r = await handleLemonEvent(order('order_created'), empty.store, env);
    expect(r.message).toBe('Pending until sign-up');
    expect(empty.orders.get('42')?.userId).toBeNull();
    expect(empty.ents.size).toBe(0);
  });
  it('processes a repeated event only once', async () => {
    await handleLemonEvent(order('order_created', {}, 'user-1'), m.store, env);
    const again = await handleLemonEvent(order('order_created', {}, 'user-1'), m.store, env);
    expect(again.message).toBe('Already processed');
  });
  it('order_refunded revokes access', async () => {
    await handleLemonEvent(order('order_created', {}, 'user-1'), m.store, env);
    const r = await handleLemonEvent(order('order_refunded', { status: 'refunded' }, 'user-1'), m.store, env);
    expect(r.message).toBe('Refund recorded');
    expect(m.ents.get('user-1:html-bridge')?.status).toBe('revoked');
    expect(m.orders.get('42')?.status).toBe('refunded');
  });
  it('ignores unknown variants, unpaid orders and other events', async () => {
    expect((await handleLemonEvent(order('order_created', { first_order_item: { variant_id: 999 } }, 'u'), m.store, env)).message).toBe('Unknown product variant');
    expect((await handleLemonEvent({ ...order('order_created', { status: 'pending' }, 'u'), data: { ...order('x').data, id: 7, attributes: { ...order('x').data.attributes, status: 'pending' } } }, m.store, env)).message).toMatch(/ignored/);
    expect((await handleLemonEvent(order('subscription_created'), m.store, env)).message).toBe('Ignored event');
    expect((await handleLemonEvent({}, m.store, env)).status).toBe(400);
  });
});

describe('webhook signature', () => {
  const secret = 'shh';
  const body = JSON.stringify({ hello: 'world' });
  const sig = createHmac('sha256', secret).update(body).digest('hex');
  it('accepts a valid signature', () => expect(verifySignature(body, sig, secret)).toBe(true));
  it('rejects a wrong or missing signature', () => {
    expect(verifySignature(body, sig.replace(/.$/, '0'), secret)).toBe(false);
    expect(verifySignature(body + ' ', sig, secret)).toBe(false);
    expect(verifySignature(body, null, secret)).toBe(false);
    expect(verifySignature(body, sig, '')).toBe(false);
  });
});
