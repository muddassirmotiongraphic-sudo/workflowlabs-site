import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { HeaderShell } from '@/components/HeaderShell';
import { Footer } from '@/components/Footer';
import { RevealObserver } from '@/components/Reveal';
import Script from 'next/script';
import { site } from '@/lib/site';

const inter = localFont({ src: '../fonts/Inter.woff2', variable: '--font-inter', weight: '100 900', display: 'swap' });
const grotesk = localFont({ src: '../fonts/SpaceGrotesk.woff2', variable: '--font-space-grotesk', weight: '300 700', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Workflow Labs — Figma plugins that remove the busywork', template: '%s | Workflow Labs' },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, url: site.url },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { themeColor: '#6d28ff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:shadow-lg">Skip to content</a>
        <HeaderShell />
        <main id="main">{children}</main>
        <Footer />
        <RevealObserver />
        {/* Vercel Web Analytics: cookie-free. Only served once deployed on Vercel with Analytics enabled. */}
        {process.env.VERCEL && <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
