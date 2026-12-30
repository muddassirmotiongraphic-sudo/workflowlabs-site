import Link from 'next/link';
import { getSessionUser } from '@/lib/viewer';
import { supabaseServer } from '@/lib/supabase/server';
import { getProduct } from '@/content/products';

export const metadata = { title: 'Purchases' };

export default async function Purchases() {
  const user = (await getSessionUser())!;
  const { data: orders } = await (await supabaseServer()).from('orders').select('lemon_order_id,product_slug,amount_cents,currency,status,receipt_url,created_at').eq('user_id', user.id).order('created_at', { ascending: false });
  if (!orders?.length) return (
    <div className="card max-w-2xl p-8"><h2 className="t-3">No purchases yet</h2><p className="mt-2 text-muted">Paid tools you buy will appear here with their receipts.</p><Link href="/products" className="btn btn-primary mt-6">Browse tools</Link></div>
  );
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[15px]">
        <thead className="text-sm text-muted"><tr>{['Date', 'Product', 'Amount', 'Status', 'Receipt'].map((h) => <th key={h} className="px-6 py-4 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">
          {orders.map((o) => (
            <tr key={o.lemon_order_id}>
              <td className="px-6 py-4">{new Date(o.created_at).toLocaleDateString('en-GB')}</td>
              <td className="px-6 py-4 font-semibold">{getProduct(o.product_slug)?.name || o.product_slug}</td>
              <td className="px-6 py-4">{(o.amount_cents / 100).toLocaleString('en-US', { style: 'currency', currency: o.currency })}</td>
              <td className="px-6 py-4"><span className={`badge ${o.status === 'paid' ? 'badge-green' : 'badge-line'}`}>{o.status === 'paid' ? 'Paid' : 'Refunded'}</span></td>
              <td className="px-6 py-4">{o.receipt_url ? <a href={o.receipt_url} className="link" target="_blank" rel="noopener">View receipt</a> : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-line px-6 py-4 text-sm text-muted">Need an invoice or a refund? Use the link in your receipt email to open the Lemon Squeezy customer portal, or email hello@workflowlabs.store.</p>
    </div>
  );
}
