import Link from 'next/link';
import { availableProducts } from '@/content/products';
import { site } from '@/lib/site';
import { Logo } from './Logo';

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ['Products', availableProducts().map((p) => [`/products/${p.slug}`, p.name] as [string, string])],
    ['Company', [['/about', 'About'], ['/coming-soon', 'Coming soon'], ['/changelog', 'Changelog'], ['/contact', 'Contact']]],
    ['Help', [['/support', 'Support'], ['/support#install', 'Install guide'], ['/refunds', 'Refunds']]],
    ['Legal', [['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/license', 'Licence']]],
  ];
  const socials = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="section-soft border-t border-line">
      <div className="container-x py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-muted">{site.tagline}</p>
            <a href={`mailto:${site.email}`} className="link mt-4 inline-block">{site.email}</a>
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-3">
                {socials.map(([name, url]) => (
                  <li key={name}><a href={url} className="badge badge-line capitalize" rel="noopener" target="_blank">{name}</a></li>
                ))}
              </ul>
            )}
          </div>
          {cols.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="font-head text-sm font-bold uppercase tracking-[0.08em] text-ink">{title}</h2>
              <ul className="mt-4 grid gap-2.5">
                {links.map(([href, label]) => (
                  <li key={href}><Link href={href} className="text-muted transition-colors hover:text-purple">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-line pt-8 text-sm text-muted md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} Workflow Labs. All rights reserved.</p>
          <p>Figma is a trademark of Figma, Inc. Workflow Labs is not affiliated with or endorsed by Figma.</p>
        </div>
      </div>
    </footer>
  );
}
