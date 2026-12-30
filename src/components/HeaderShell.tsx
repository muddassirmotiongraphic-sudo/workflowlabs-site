'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Header, type HeaderUser } from './Header';

/** Loads the signed-in user on the client so marketing pages stay static and fast. */
export function HeaderShell() {
  const [user, setUser] = useState<HeaderUser>(null);
  const pathname = usePathname();
  useEffect(() => {
    let live = true;
    fetch('/api/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => live && setUser(d.user))
      .catch(() => {});
    return () => { live = false; };
  }, [pathname]);
  return <Header user={user} />;
}
