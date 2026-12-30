import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { products, comingSoon, productForVariant } from '@/content/products';

const pub = (src: string) => path.join(__dirname, '../../public', src);

describe('product data', () => {
  it('has unique, URL-safe slugs', () => {
    const slugs = [...products, ...comingSoon].map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach((s) => expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
  });
  it.each(products.map((p) => [p.slug, p] as const))('%s has required content and existing images', (_, p) => {
    expect(p.name && p.tagline && p.summary && p.description).toBeTruthy();
    expect(p.features.length).toBeGreaterThanOrEqual(3);
    expect(p.steps.length).toBeGreaterThanOrEqual(1);
    expect(p.faq.length).toBeGreaterThanOrEqual(1);
    for (const src of [p.media.icon, p.media.cover, p.media.logo, p.media.screenshot, ...p.media.gallery.map((g) => g.src)].filter(Boolean) as string[]) {
      expect(fs.existsSync(pub(src)), `${src} exists`).toBe(true);
    }
    p.media.gallery.forEach((g) => expect(g.alt.length).toBeGreaterThan(5));
  });
  it('prices match the brief', () => {
    expect(products.find((p) => p.slug === 'pdf-pack')!.price.type).toBe('free');
    expect(products.find((p) => p.slug === 'motionbridge')!.price.type).toBe('free');
    const hb = products.find((p) => p.slug === 'html-bridge')!.price;
    expect(hb.type === 'paid' && hb.amount === 29 && hb.currency === 'USD').toBe(true);
  });
  it('maps Lemon Squeezy variants to products via env vars', () => {
    expect(productForVariant(123, { LEMONSQUEEZY_VARIANT_HTML_BRIDGE: '123' })?.slug).toBe('html-bridge');
    expect(productForVariant(123, {})).toBeUndefined();
  });
});
