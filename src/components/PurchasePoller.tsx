'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Notice } from './Form';

/** After checkout, wait for the webhook to grant access (up to 30 s), then refresh. */
export function PurchasePoller({ product, owned }: { product: string; owned: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<'waiting' | 'done' | 'slow'>(owned ? 'done' : 'waiting');
  useEffect(() => {
    if (owned) return;
    let tries = 0;
    const t = setInterval(async () => {
      tries++;
      const r = await fetch(`/api/entitlement?product=${encodeURIComponent(product)}`, { cache: 'no-store' }).then((x) => x.json()).catch(() => ({}));
      if (r.owned) { clearInterval(t); setState('done'); router.refresh(); }
      else if (tries >= 15) { clearInterval(t); setState('slow'); }
    }, 2000);
    return () => clearInterval(t);
  }, [owned, product, router]);
  return (
    <div className="mb-8 max-w-2xl">
      {state === 'waiting' && <Notice tone="info"><span className="inline-flex items-center gap-2"><span className="spinner" aria-hidden="true" />Finishing your purchase…</span></Notice>}
      {state === 'done' && <Notice ok>Thank you! Your purchase is complete — your download is ready below.</Notice>}
      {state === 'slow' && <Notice>Your payment went through, but access is taking longer than usual. Refresh in a minute, or email hello@workflowlabs.store with your order number.</Notice>}
    </div>
  );
}
