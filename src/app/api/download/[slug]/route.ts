import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { getProduct } from '@/content/products';
import { canDownload } from '@/lib/access';
import { getSessionUser, toViewer } from '@/lib/viewer';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { adminConfigured, env } from '@/lib/env';
import { rateLimit, clientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/** Checks session → verified email → entitlement, logs the download, then redirects to a 60-second signed URL. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const back = (path: string) => NextResponse.redirect(new URL(path, req.url), { status: 303 });

  const user = await getSessionUser();
  if (!user) return back(`/login?next=${encodeURIComponent(`/products/${slug}`)}`);
  if (!user.verified) return back('/account');
  if (!canDownload(product, toViewer(user))) {
    return req.headers.get('accept')?.includes('text/html') ? back(`/products/${slug}`) : NextResponse.json({ error: 'Purchase required' }, { status: 403 });
  }
  if (!adminConfigured()) return NextResponse.json({ error: 'Downloads are not configured yet' }, { status: 503 });
  if (!rateLimit(`download:${user.id}`, 20)) return NextResponse.json({ error: 'Too many downloads. Try again in a few minutes.' }, { status: 429 });

  const admin = supabaseAdmin();
  const wanted = req.nextUrl.searchParams.get('version');
  let query = admin.from('product_versions').select('version,storage_path').eq('product_slug', slug);
  query = wanted ? query.eq('version', wanted) : query.eq('is_latest', true);
  const { data: version } = await query.maybeSingle();
  if (!version) return NextResponse.json({ error: 'No file uploaded for this product yet' }, { status: 404 });

  const filename = `${product.name.replace(/\s+/g, '-')}-v${version.version}.zip`;
  const { data: signed, error } = await admin.storage.from('plugin-files').createSignedUrl(version.storage_path, 60, { download: filename });
  if (error || !signed) return NextResponse.json({ error: 'Could not prepare the download' }, { status: 500 });

  const ipHash = createHash('sha256').update(env.ipSalt + clientIp(req.headers)).digest('hex');
  await admin.from('downloads').insert({ user_id: user.id, product_slug: slug, version: version.version, ip_hash: ipHash });
  return NextResponse.redirect(signed.signedUrl, { status: 303 });
}
