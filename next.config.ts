import type { NextConfig } from 'next';

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://app.lemonsqueezy.com https://va.vercel-scripts.com" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''),
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self'",
  `connect-src 'self' ${supabase} https://api.lemonsqueezy.com https://vitals.vercel-insights.com`,
  "frame-src 'self' https://*.lemonsqueezy.com",
  "frame-ancestors 'self'",
  "form-action 'self' https://accounts.google.com " + supabase,
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

const nextConfig: NextConfig = {
  // Self-contained server build: required by Hostinger's Node.js hosting, harmless on Vercel.
  output: 'standalone',
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'], dangerouslyAllowSVG: true, contentDispositionType: 'attachment', contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;" },
  experimental: { serverActions: { bodySizeLimit: '50mb' } },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
  async redirects() {
    return [{ source: '/:path*', has: [{ type: 'host', value: 'www.workflowlabs.store' }], destination: 'https://workflowlabs.store/:path*', permanent: true }];
  },
};

export default nextConfig;
