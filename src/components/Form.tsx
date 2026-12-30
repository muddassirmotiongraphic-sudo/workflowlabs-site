'use client';
import { useFormStatus } from 'react-dom';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export function Submit({ children, className = 'btn btn-primary', pendingText }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending}>
      {pending && <span className="spinner" aria-hidden="true" />}
      {pending ? pendingText || 'Please wait…' : children}
    </button>
  );
}

export function Field({ label, name, error, hint, as = 'input', ...props }: { label: string; name: string; error?: string; hint?: string; as?: 'input' | 'textarea' | 'select' } & React.InputHTMLAttributes<HTMLInputElement> & React.SelectHTMLAttributes<HTMLSelectElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = `f-${name}`;
  const describedBy = [error ? `${id}-err` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  const common = { id, name, className: 'input', 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, ...props };
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      {as === 'textarea' ? <textarea {...(common as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} /> : as === 'select' ? <select {...(common as React.SelectHTMLAttributes<HTMLSelectElement>)} /> : <input {...(common as React.InputHTMLAttributes<HTMLInputElement>)} />}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-err`} className="field-error"><AlertCircle className="h-4 w-4" aria-hidden="true" />{error}</p>
      )}
    </div>
  );
}

export function Notice({ ok, children, tone }: { ok?: boolean; children: React.ReactNode; tone?: 'info' }) {
  const cls = tone === 'info' ? 'notice-info' : ok ? 'notice-success' : 'notice-error';
  const IconCmp = tone === 'info' ? Info : ok ? CheckCircle2 : AlertCircle;
  return (
    <div className={`notice ${cls}`} role={ok || tone ? 'status' : 'alert'}>
      <IconCmp className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

/** Invisible honeypot field: bots fill it, people never see it. */
export function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}
