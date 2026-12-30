import Image from 'next/image';
import Link from 'next/link';
import { availableProducts, priceLabel } from '@/content/products';
import { getSessionUser } from '@/lib/viewer';
import { supabaseServer } from '@/lib/supabase/server';
import { AccessButton } from '@/components/AccessButton';
import { PurchasePoller } from '@/components/PurchasePoller';
import { Accent } from '@/components/Accent';

export const metadata = { title: 'My plugins' };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ purchase?: string; product?: string }> }) {
  const user = (await getSessionUser())!;
  const sp = await searchParams;
  const supabase = await supabaseServer();
  const [{ data: versions }, { data: downloads }] = await Promise.all([
    supabase.from('product_versions').select('product_slug,version,released_at,is_latest,release_notes').order('released_at', { ascending: false }),
    supabase.from('downloads').select('product_slug,version,created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
  ]);
  const latest = (slug: string) => versions?.find((v) => v.product_slug === slug && v.is_latest);
  const older = (slug: string) => versions?.filter((v) => v.product_slug === slug && !v.is_latest) || [];
  const lastDownload = (slug: string) => downloads?.find((d) => d.product_slug === slug);

  return (
    <>
      {sp.purchase === 'success' && sp.product && <PurchasePoller product={sp.product} owned={user.owned.includes(sp.product)} />}
      <div className="product-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {availableProducts().map((p) => {
          const owned = p.price.type === 'free' || user.owned.includes(p.slug);
          const v = latest(p.slug);
          const last = lastDownload(p.slug);
          const update = v && last && last.version !== v.version;
          return (
            <article key={p.slug} className="card flex flex-col p-7">
              <div className="flex items-start justify-between gap-3">
                <Image sizes="56px" src={p.media.icon} alt="" width={56} height={56} className="h-14 w-14 rounded-2xl" />
                <div className="flex flex-wrap justify-end gap-2">
                  {p.price.type === 'free' ? <span className="badge badge-green">Free</span> : owned ? <span className="badge badge-green">Owned</span> : <span className="badge badge-tint">{priceLabel(p)}</span>}
                  {update && <span className="badge badge-purple">Update available</span>}
                </div>
              </div>
              <h2 className="t-3 mt-5 text-2xl">{p.name}</h2>
              <p className="mt-1 text-[15px] text-muted"><Accent text={p.tagline} /></p>
              <dl className="mt-5 grid gap-1.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted">Latest version</dt><dd className="font-semibold">{v ? `v${v.version}` : p.version && !p.placeholder ? `v${p.version}` : '—'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">Last downloaded</dt><dd>{last ? `v${last.version} · ${new Date(last.created_at).toLocaleDateString('en-GB')}` : 'Never'}</dd></div>
              </dl>
              <div className="mt-6 grid gap-3">
                {v || !owned ? <AccessButton product={p} size="" /> : <p className="notice notice-info">The first version is being uploaded. Check back soon.</p>}
                <div className="flex gap-4 text-sm"><Link href="/support#install" className="link">Install guide</Link><Link href={`/products/${p.slug}`} className="link">What&apos;s new</Link></div>
              </div>
              {owned && older(p.slug).length > 0 && (
                <details className="mt-5 text-sm">
                  <summary className="cursor-pointer text-muted hover:text-purple">Earlier versions</summary>
                  <ul className="mt-2 grid gap-1.5">{older(p.slug).map((o) => <li key={o.version}><a className="link" href={`/api/download/${p.slug}?version=${encodeURIComponent(o.version)}`}>v{o.version}</a> <span className="text-muted">· {new Date(o.released_at).toLocaleDateString('en-GB')}</span></li>)}</ul>
                </details>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
