'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { startCheckout, resendVerification, joinWaitlist, type FormState } from '@/app/actions';
import { InstallSteps } from './InstallSteps';
import { Honeypot, Notice, Submit } from './Form';

declare global {
  interface Window {
    createLemonSqueezy?: () => void;
    LemonSqueezy?: { Url: { Open: (url: string) => void } };
  }
}

function loadLemon(): Promise<void> {
  return new Promise((resolve) => {
    if (window.LemonSqueezy) return resolve();
    const s = document.createElement('script');
    s.src = 'https://app.lemonsqueezy.com/js/lemon.js';
    s.defer = true;
    s.onload = () => { window.createLemonSqueezy?.(); resolve(); };
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
}

export function BuyButton({ slug, label, className, autoOpen = false }: { slug: string; label: string; className: string; autoOpen?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const started = useRef(false);
  async function buy() {
    setBusy(true);
    setError('');
    const res = await startCheckout(slug);
    if (!res.url) { setError(res.error || 'Checkout could not start.'); setBusy(false); return; }
    await loadLemon();
    if (window.LemonSqueezy) window.LemonSqueezy.Url.Open(res.url);
    else window.location.href = res.url; // fallback: full-page checkout
    setBusy(false);
  }
  useEffect(() => {
    if (autoOpen && !started.current) { started.current = true; void buy(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen]);
  return (
    <div className="grid gap-3">
      <button className={className} onClick={buy} disabled={busy}>
        {busy && <span className="spinner" aria-hidden="true" />}
        {busy ? 'Opening checkout…' : label}
      </button>
      {error && <Notice>{error}</Notice>}
    </div>
  );
}

export function DownloadButton({ href, label, name, className, steps }: { href: string; label: string; name: string; className: string; steps?: string[] }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <>
      <a href={href} className={className} onClick={() => setTimeout(() => setOpen(true), 300)}>
        <Download className="h-5 w-5" aria-hidden="true" />
        {label}
      </a>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="install-title" className="fixed inset-0 z-[60] grid place-items-center bg-[rgba(15,13,23,.55)] p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="card w-full max-w-lg p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="eyebrow">Download started</span>
                <h2 id="install-title" className="t-3 mt-4 text-2xl">Install {name} in Figma</h2>
              </div>
              <button ref={closeRef} className="grid h-11 w-11 place-items-center rounded-full hover:bg-tint" onClick={() => setOpen(false)} aria-label="Close"><X aria-hidden="true" /></button>
            </div>
            <div className="mt-6"><InstallSteps name={name} steps={steps} /></div>
            <a href="/support#install" className="link mt-6 inline-block">Full install guide</a>
          </div>
        </div>
      )}
    </>
  );
}

export function ResendButton({ label, className }: { label: string; className: string }) {
  const [state, action] = useActionState<FormState, FormData>(resendVerification, null);
  return (
    <form action={action} className="grid gap-3">
      <Submit className={className} pendingText="Sending…">{label}</Submit>
      <p className="text-sm text-muted">We sent a link to your inbox. Click the button to send it again.</p>
      {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
    </form>
  );
}

export function NotifyForm({ slug, signedIn, compact = false }: { slug: string; signedIn: boolean; compact?: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(joinWaitlist, null);
  if (state?.ok) return <Notice ok>{state.message}</Notice>;
  return (
    <form action={action} className="relative grid gap-3" noValidate>
      <Honeypot />
      <input type="hidden" name="product" value={slug} />
      <div className={`flex gap-2 ${compact ? 'flex-col sm:flex-row' : 'flex-col sm:flex-row'}`}>
        {!signedIn && (
          <>
            <label htmlFor={`notify-${slug || 'all'}`} className="sr-only">Email address</label>
            <input id={`notify-${slug || 'all'}`} name="email" type="email" required autoComplete="email" placeholder="you@studio.com" className="input sm:max-w-xs" aria-invalid={state?.errors?.email ? true : undefined} />
          </>
        )}
        <Submit className="btn btn-primary" pendingText="Adding…">Notify me</Submit>
      </div>
      {state?.errors?.email && <p className="field-error">{state.errors.email}</p>}
      {state?.message && !state.ok && <Notice>{state.message}</Notice>}
    </form>
  );
}
