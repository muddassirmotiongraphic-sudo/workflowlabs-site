/** Only allow same-site relative paths as redirect targets (no //evil.com, no schemes). */
export function safeNext(value: string | null | undefined, fallback = '/account'): string {
  if (!value || typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (/[\r\n]/.test(value)) return fallback;
  return value;
}
