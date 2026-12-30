'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { signUp, signIn, signInWithGoogle, requestPasswordReset, updatePassword, resendVerification, type FormState } from '@/app/actions';
import { Field, Notice, Submit } from './Form';

function Password({ name = 'password', label = 'Password', error, autoComplete, hint }: { name?: string; label?: string; error?: string; autoComplete: string; hint?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Field label={label} name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} error={error} hint={hint} required />
      <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-[30px] grid h-11 w-11 place-items-center rounded-full text-muted hover:text-purple" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
        {show ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
      </button>
    </div>
  );
}

function GoogleButton({ next }: { next: string }) {
  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="next" value={next} />
      <Submit className="btn btn-outline w-full border-line text-ink" pendingText="Redirecting…">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7Z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"/></svg>
        Continue with Google
      </Submit>
    </form>
  );
}

const Divider = () => (
  <div className="my-6 flex items-center gap-3 text-sm text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
);

export function SignupForm({ next, buy }: { next: string; buy: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(signUp, null);
  const e = state?.errors || {};
  const q = `?next=${encodeURIComponent(next)}${buy ? '&buy=1' : ''}`;
  return (
    <>
      <GoogleButton next={next} />
      <Divider />
      <form action={action} className="grid gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        {buy && <input type="hidden" name="buy" value="1" />}
        <Field label="Name (optional)" name="name" autoComplete="name" defaultValue={state?.values?.name} error={e.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} error={e.email} required />
        <Password autoComplete="new-password" error={e.password} hint="At least 10 characters. A short phrase is easy to remember." />
        <label className="flex items-start gap-3 text-sm text-muted">
          <input type="checkbox" name="marketing" className="mt-0.5 h-5 w-5 accent-[#6d28ff]" />
          Email me when new tools and updates ship.
        </label>
        {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
        <Submit className="btn btn-primary btn-lg w-full" pendingText="Creating account…">Create free account</Submit>
        <p className="text-center text-xs text-muted">By signing up you agree to our <Link href="/terms" className="link font-medium">Terms</Link> and <Link href="/privacy" className="link font-medium">Privacy policy</Link>.</p>
      </form>
      <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link href={`/login${q}`} className="link">Sign in</Link></p>
    </>
  );
}

export function LoginForm({ next, buy, notice, error }: { next: string; buy: boolean; notice?: string; error?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, null);
  const e = state?.errors || {};
  const q = `?next=${encodeURIComponent(next)}${buy ? '&buy=1' : ''}`;
  return (
    <>
      {notice && <div className="mb-5"><Notice ok>{notice}</Notice></div>}
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      <GoogleButton next={next} />
      <Divider />
      <form action={action} className="grid gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        {buy && <input type="hidden" name="buy" value="1" />}
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} error={e.email} required />
        <Password autoComplete="current-password" error={e.password} />
        <Link href="/forgot-password" className="link -mt-1 justify-self-end text-sm">Forgot password?</Link>
        {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
        <Submit className="btn btn-primary btn-lg w-full" pendingText="Signing in…">Sign in</Submit>
      </form>
      <p className="mt-6 text-center text-sm text-muted">New here? <Link href={`/signup${q}`} className="link">Create a free account</Link></p>
    </>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, null);
  if (state?.ok) return <Notice ok>{state.message}</Notice>;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Field label="Email" name="email" type="email" autoComplete="email" error={state?.errors?.email} required />
      {state?.message && <Notice>{state.message}</Notice>}
      <Submit className="btn btn-primary btn-lg w-full" pendingText="Sending…">Send reset link</Submit>
      <Link href="/login" className="link text-center text-sm">Back to sign in</Link>
    </form>
  );
}

export function ResetForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, null);
  if (state?.ok) return (<div className="grid gap-4"><Notice ok>{state.message}</Notice><Link href="/account" className="btn btn-primary btn-lg">Go to My plugins</Link></div>);
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Password autoComplete="new-password" label="New password" error={state?.errors?.password} hint="At least 10 characters." />
      <Password name="confirm" autoComplete="new-password" label="Confirm new password" error={state?.errors?.confirm} />
      {state?.message && <Notice>{state.message}</Notice>}
      <Submit className="btn btn-primary btn-lg w-full" pendingText="Saving…">Update password</Submit>
    </form>
  );
}

export function ResendForm({ email }: { email: string }) {
  const [state, action] = useActionState<FormState, FormData>(resendVerification, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="email" value={email} />
      {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
      <Submit className="btn btn-outline w-full" pendingText="Sending…">Resend verification email</Submit>
    </form>
  );
}
