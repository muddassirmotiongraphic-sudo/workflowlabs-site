'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { Logo } from './Logo';

const nav = [
  { href: '/products', label: 'Products' },
  { href: '/coming-soon', label: 'Coming soon' },
  { href: '/changelog', label: 'Changelog' },
  { href: '/support', label: 'Support' },
  { href: '/about', label: 'About' },
];

export type HeaderUser = { name: string; email: string; isAdmin: boolean } | null;

export function Header({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); setMenu(false); }, [pathname]);

  // Mobile menu: lock scroll, trap focus, close with Escape.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const el = overlay.current;
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>('a,button') || []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
      if (e.key === 'Tab') {
        const f = [toggle.current!, ...focusables()];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open]);

  const initial = (user?.name || user?.email || '?').trim().charAt(0).toUpperCase();
  const current = (href: string) => (pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined);

  return (
    <header className={`site-header ${scrolled || open ? 'scrolled' : ''}`}>
      <div className="container-x">
        <div className="bar">
          <Logo />
          <nav aria-label="Main" className="ml-4 hidden flex-1 items-center gap-1 lg:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="nav-link" aria-current={current(n.href)}>{n.label}</Link>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <Link href="/account" className="btn btn-primary btn-sm">My plugins</Link>
                <div className="relative">
                  <button className="flex items-center gap-1.5 rounded-full p-1 pr-2 hover:bg-tint" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
                    <span className="grid h-9 w-9 place-items-center rounded-full gradient-fill font-head font-bold text-white">{initial}</span>
                    <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
                    <span className="sr-only">Account menu</span>
                  </button>
                  {menu && (
                    <div role="menu" className="card absolute right-0 top-12 w-56 p-2 text-[15px]" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                      <p className="truncate px-3 py-2 text-sm text-muted">{user.email}</p>
                      {[['/account', 'My plugins'], ['/account/purchases', 'Purchases'], ['/account/settings', 'Settings'], ...(user.isAdmin ? [['/admin', 'Admin']] : [])].map(([href, label]) => (
                        <Link key={href} role="menuitem" href={href} className="block rounded-xl px-3 py-2 hover:bg-tint hover:text-purple">{label}</Link>
                      ))}
                      <form action="/auth/signout" method="post">
                        <button role="menuitem" className="block w-full rounded-xl px-3 py-2 text-left hover:bg-tint hover:text-purple">Sign out</button>
                      </form>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost btn-sm">Sign in</Link>
                <Link href="/signup" className="btn btn-primary btn-sm">Get started</Link>
              </>
            )}
          </div>
          <button ref={toggle} className="ml-auto grid h-11 w-11 place-items-center rounded-full lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" ref={overlay} className="fixed inset-0 -z-10 flex flex-col bg-white px-6 pb-8 pt-28 lg:hidden" style={{ pointerEvents: 'auto' }}>
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={current(n.href)} className="rounded-2xl px-3 py-3 font-head text-3xl font-bold tracking-tight hover:bg-tint hover:text-purple">{n.label}</Link>
            ))}
          </nav>
          <div className="mt-auto grid gap-3">
            {user ? (
              <>
                <Link href="/account" className="btn btn-primary btn-lg">My plugins</Link>
                <form action="/auth/signout" method="post"><button className="btn btn-outline btn-lg w-full">Sign out</button></form>
              </>
            ) : (
              <>
                <Link href="/signup" className="btn btn-primary btn-lg">Get started</Link>
                <Link href="/login" className="btn btn-outline btn-lg">Sign in</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
