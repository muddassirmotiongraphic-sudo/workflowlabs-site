import { describe, it, expect } from 'vitest';
import { safeNext } from '@/lib/safe-next';

describe('safeNext', () => {
  it('keeps relative paths', () => expect(safeNext('/products/pdf-pack?buy=1')).toBe('/products/pdf-pack?buy=1'));
  it.each(['https://evil.com', '//evil.com', '/\\evil.com', 'javascript:alert(1)', '/ok\r\nSet-Cookie: x', '', null, undefined])('rejects %s', (v) => {
    expect(safeNext(v as string)).toBe('/account');
  });
});
