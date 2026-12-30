import { notFound } from 'next/navigation';
import { getSessionUser } from '@/lib/viewer';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { adminConfigured } from '@/lib/env';
import { products } from '@/content/products';
import { Orbs } from '@/components/Orbs';
import { UploadForm, GrantForm } from '@/components/AdminForms';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false } };

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user?.isAdmin || !adminConfigured()) notFound();
  const db = supabaseAdmin();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const [users, downloads, orders, waitlist, versions] = await Promise.all([
    db.auth.admin.listUsers({ perPage: 1000 }),
    db.from('downloads').select('product_slug').gte('created_at', since),
    db.from('orders').select('lemon_order_id,email,product_slug,amount_cents,currency,status,created_at').order('created_at', { ascending: false }).limit(50),
    db.from('waitlist').select('email,product_slug,created_at').order('created_at', { ascending: false }),
    db.from('product_versions').select('product_slug,version,is_latest,size_bytes,released_at').order('released_at', { ascending: false }),
  ]);
  const all = users.data?.users || [];
  const paid = (orders.data || []).filter((o) => o.status === 'paid');
  const revenue = paid.reduce((s, o) => s + o.amount_cents, 0) / 100;
  const count = (slug: string | null, list: { product_slug: string | null }[] | null) => (list || []).filter((d) => d.product_slug === slug).length;
  const stats = [
    ['Users', all.length],
    ['Verified', all.filter((u) => u.email_confirmed_at).length],
    ['Downloads (30 days)', downloads.data?.length || 0],
    ['Revenue (last 50 orders)', `$${revenue.toFixed(2)}`],
  ];

  return (
    <section className="relative overflow-hidden pb-28 pt-32 lg:pt-40">
      <Orbs />
      <div className="container-x relative grid gap-8">
        <div><p className="eyebrow">Admin</p><h1 className="t-2 mt-4">Workflow Labs <span className="accent">dashboard</span></h1></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([label, value]) => <div key={label} className="card p-6"><p className="text-sm text-muted">{label}</p><p className="mt-1 font-head text-4xl font-bold tracking-tight">{value}</p></div>)}
        </div>

        <div className="card p-7">
          <h2 className="t-3">Products</h2>
          <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[15px]">
            <thead className="text-sm text-muted"><tr><th className="py-3">Product</th><th>Latest file</th><th>Downloads (30 d)</th><th>Waitlist</th></tr></thead>
            <tbody className="divide-y divide-line">{products.map((p) => {
              const latest = versions.data?.find((v) => v.product_slug === p.slug && v.is_latest);
              return <tr key={p.slug}><td className="py-3 font-semibold">{p.name}</td><td>{latest ? `v${latest.version} · ${(latest.size_bytes / 1048576).toFixed(1)} MB` : <span className="text-error">No file uploaded</span>}</td><td>{count(p.slug, downloads.data)}</td><td>{count(p.slug, waitlist.data)}</td></tr>;
            })}</tbody>
          </table></div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="card p-7"><h2 className="t-3 mb-5">Upload a new version</h2><UploadForm products={products.map((p) => ({ slug: p.slug, name: p.name }))} /></div>
          <div className="card p-7"><h2 className="t-3 mb-5">Grant access manually</h2><GrantForm products={products.filter((p) => p.price.type === 'paid').map((p) => ({ slug: p.slug, name: p.name }))} /></div>
        </div>

        <div className="card p-7">
          <h2 className="t-3">Recent orders</h2>
          {orders.data?.length ? (
            <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[15px]">
              <thead className="text-sm text-muted"><tr><th className="py-3">Date</th><th>Email</th><th>Product</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody className="divide-y divide-line">{orders.data.map((o) => <tr key={o.lemon_order_id}><td className="py-3">{new Date(o.created_at).toLocaleDateString('en-GB')}</td><td>{o.email}</td><td>{o.product_slug}</td><td>${(o.amount_cents / 100).toFixed(2)}</td><td>{o.status}</td></tr>)}</tbody>
            </table></div>
          ) : <p className="mt-3 text-muted">No orders yet.</p>}
        </div>

        <div className="card p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="t-3">Waitlist ({waitlist.data?.length || 0})</h2><a href="/api/admin/waitlist" className="btn btn-outline btn-sm">Export CSV</a></div>
          <ul className="mt-4 grid gap-1 text-[15px]">{(waitlist.data || []).slice(0, 20).map((w) => <li key={w.email + w.product_slug}>{w.email} <span className="text-muted">· {w.product_slug || 'anything new'}</span></li>)}</ul>
        </div>
      </div>
    </section>
  );
}
