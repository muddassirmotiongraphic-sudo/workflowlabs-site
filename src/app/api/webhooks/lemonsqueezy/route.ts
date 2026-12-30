import { NextResponse, type NextRequest } from 'next/server';
import { verifySignature } from '@/lib/lemonsqueezy';
import { handleLemonEvent, type WebhookStore } from '@/lib/webhook';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { env, adminConfigured } from '@/lib/env';

export const dynamic = 'force-dynamic';

function supabaseStore(): WebhookStore {
  const db = supabaseAdmin();
  return {
    async claimEvent(key, type) {
      const { error } = await db.from('webhook_events').insert({ id: key, type });
      return !error; // unique violation → already processed
    },
    async findUserIdByEmail(email) {
      const { data } = await db.rpc('user_id_by_email', { p_email: email });
      return (data as string | null) || null;
    },
    async upsertOrder(o) {
      const { error } = await db.from('orders').upsert(
        { lemon_order_id: o.lemonOrderId, user_id: o.userId, email: o.email, product_slug: o.productSlug, amount_cents: o.amountCents, currency: o.currency, status: o.status, receipt_url: o.receiptUrl },
        { onConflict: 'lemon_order_id' },
      );
      if (error) throw error;
    },
    async grant(userId, productSlug, lemonOrderId) {
      const { error } = await db.from('entitlements').upsert({ user_id: userId, product_slug: productSlug, source: 'purchase', order_id: lemonOrderId, status: 'active' }, { onConflict: 'user_id,product_slug' });
      if (error) throw error;
    },
    async revokeByOrder(lemonOrderId) {
      await db.from('entitlements').update({ status: 'revoked' }).eq('order_id', lemonOrderId);
    },
  };
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get('x-signature'), env.lemonWebhookSecret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }
  if (!adminConfigured()) return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  let event;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Bad JSON' }, { status: 400 }); }
  try {
    const result = await handleLemonEvent(event, supabaseStore());
    return NextResponse.json({ message: result.message }, { status: result.status });
  } catch (e) {
    console.error('[lemonsqueezy webhook]', e);
    // 500 makes Lemon Squeezy retry; the event claim is released so the retry can run.
    await supabaseAdmin().from('webhook_events').delete().eq('id', `${event?.meta?.event_name}:${event?.data?.id}`);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
  }
}
