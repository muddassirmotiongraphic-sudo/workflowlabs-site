'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AccountNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const links = [['/account', 'My plugins'], ['/account/purchases', 'Purchases'], ['/account/settings', 'Settings'], ...(isAdmin ? [['/admin', 'Admin']] : [])];
  return (
    <nav aria-label="Account" className="mt-8 flex flex-wrap gap-2">
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className={`btn btn-sm ${path === href ? 'btn-dark' : 'btn-outline border-line text-ink'}`}>{label}</Link>
      ))}
    </nav>
  );
}
