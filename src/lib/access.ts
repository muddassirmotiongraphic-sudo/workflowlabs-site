import type { Product } from '@/content/products';

export type Viewer =
  | { signedIn: false }
  | { signedIn: true; verified: boolean; owns: (slug: string) => boolean };

export type AccessAction =
  | { kind: 'signup'; label: string; href: string }
  | { kind: 'verify'; label: string }
  | { kind: 'download'; label: string; href: string }
  | { kind: 'buy'; label: string; slug: string }
  | { kind: 'notify'; label: string; slug: string };

/** The access-button rules from the brief, in one tested function. */
export function accessAction(product: Product, viewer: Viewer): AccessAction {
  const back = `/products/${product.slug}`;
  if (product.status === 'coming-soon') return { kind: 'notify', label: 'Notify me', slug: product.slug };
  const paid = product.price.type === 'paid';
  const price = product.price.type === 'paid' ? product.price.label : '';
  if (!viewer.signedIn) {
    return paid
      ? { kind: 'signup', label: `Buy — ${price}`, href: `/signup?next=${encodeURIComponent(back)}&buy=1` }
      : { kind: 'signup', label: 'Sign up to download', href: `/signup?next=${encodeURIComponent(back)}` };
  }
  if (!viewer.verified) return { kind: 'verify', label: 'Verify your email to download' };
  if (paid && !viewer.owns(product.slug)) return { kind: 'buy', label: `Buy — ${price}`, slug: product.slug };
  return { kind: 'download', label: paid ? 'Download' : 'Download free', href: `/api/download/${product.slug}` };
}

/** Server-side check used by the download endpoint. */
export function canDownload(product: Product, viewer: Viewer): boolean {
  if (product.status !== 'available' && product.status !== 'beta') return false;
  if (!viewer.signedIn || !viewer.verified) return false;
  return product.price.type === 'free' || viewer.owns(product.slug);
}
