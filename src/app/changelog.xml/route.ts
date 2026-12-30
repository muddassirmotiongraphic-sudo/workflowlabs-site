import { allChangelog } from '@/content/products';
import { site } from '@/lib/site';

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export function GET() {
  const items = allChangelog()
    .map((e) => `<item><title>${esc(`${e.product.name} ${e.version}`)}</title><link>${site.url}/products/${e.product.slug}</link><guid isPermaLink="false">${e.product.slug}-${e.version}</guid><pubDate>${new Date(e.date).toUTCString()}</pubDate><description>${esc(e.notes.join(' '))}</description></item>`)
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Workflow Labs changelog</title><link>${site.url}/changelog</link><description>Releases of every Workflow Labs tool.</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
