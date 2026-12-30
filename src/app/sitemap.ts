import type { MetadataRoute } from 'next';
import { availableProducts } from '@/content/products';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/products', '/coming-soon', '/changelog', '/about', '/support', '/contact', '/privacy', '/terms', '/license', '/refunds'];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.6 })),
    ...availableProducts().filter((p) => !p.placeholder).map((p) => ({ url: `${site.url}/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.9 })),
  ];
}
