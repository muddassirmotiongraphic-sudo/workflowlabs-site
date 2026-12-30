import { describe, it, expect } from 'vitest';
import { accessAction, canDownload, type Viewer } from '@/lib/access';
import { getProduct, type Product } from '@/content/products';

const free = getProduct('pdf-pack')!;
const paid = getProduct('html-bridge')!;
const soon: Product = { ...free, slug: 'next-tool', status: 'coming-soon' };
const signedOut: Viewer = { signedIn: false };
const unverified: Viewer = { signedIn: true, verified: false, owns: () => false };
const verified: Viewer = { signedIn: true, verified: true, owns: () => false };
const owner: Viewer = { signedIn: true, verified: true, owns: (s) => s === 'html-bridge' };

describe('access button rules', () => {
  it('signed out: free → sign up to download, paid → buy via sign-up with buy=1', () => {
    expect(accessAction(free, signedOut)).toEqual({ kind: 'signup', label: 'Sign up to download', href: '/signup?next=%2Fproducts%2Fpdf-pack' });
    expect(accessAction(paid, signedOut)).toEqual({ kind: 'signup', label: 'Buy — $29', href: '/signup?next=%2Fproducts%2Fhtml-bridge&buy=1' });
  });
  it('unverified email → verify', () => {
    expect(accessAction(free, unverified).kind).toBe('verify');
    expect(accessAction(paid, unverified).kind).toBe('verify');
  });
  it('verified: free → download, paid not owned → buy, owned → download', () => {
    expect(accessAction(free, verified)).toMatchObject({ kind: 'download', label: 'Download free', href: '/api/download/pdf-pack' });
    expect(accessAction(paid, verified)).toMatchObject({ kind: 'buy', label: 'Buy — $29' });
    expect(accessAction(paid, owner)).toMatchObject({ kind: 'download', label: 'Download' });
  });
  it('coming soon → notify me, for everyone', () => {
    expect(accessAction(soon, signedOut).kind).toBe('notify');
    expect(accessAction(soon, owner).kind).toBe('notify');
  });
  it('server download check matches the rules', () => {
    expect(canDownload(free, signedOut)).toBe(false);
    expect(canDownload(free, unverified)).toBe(false);
    expect(canDownload(free, verified)).toBe(true);
    expect(canDownload(paid, verified)).toBe(false);
    expect(canDownload(paid, owner)).toBe(true);
    expect(canDownload(soon, owner)).toBe(false);
  });
});
