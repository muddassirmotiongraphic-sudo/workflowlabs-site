'use client';
import { useActionState } from 'react';
import { updateProfile, changeEmail, updatePassword, deleteAccount, type FormState } from '@/app/actions';
import { Field, Notice, Submit } from './Form';

export function ProfileForm({ name, marketing }: { name: string; marketing: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(updateProfile, null);
  return (
    <form action={action} className="grid gap-4">
      <Field label="Name" name="name" defaultValue={name} autoComplete="name" />
      <label className="flex items-start gap-3 text-[15px]"><input type="checkbox" name="marketing" defaultChecked={marketing} className="mt-0.5 h-5 w-5 accent-[#6d28ff]" />Email me when new tools and updates ship.</label>
      {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
      <div><Submit pendingText="Saving…">Save changes</Submit></div>
    </form>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [state, action] = useActionState<FormState, FormData>(changeEmail, null);
  return (
    <form action={action} className="grid gap-4">
      <Field label="Email" name="email" type="email" defaultValue={email} autoComplete="email" error={state?.errors?.email} hint="We'll send a confirmation link to the new address." />
      {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
      <div><Submit className="btn btn-outline" pendingText="Sending…">Change email</Submit></div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="New password" name="password" type="password" autoComplete="new-password" error={state?.errors?.password} />
      <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" error={state?.errors?.confirm} />
      {state?.message && <div className="sm:col-span-2"><Notice ok={state.ok}>{state.message}</Notice></div>}
      <div><Submit className="btn btn-outline" pendingText="Saving…">Update password</Submit></div>
    </form>
  );
}

export function DeleteForm() {
  const [state, action] = useActionState<FormState, FormData>(deleteAccount, null);
  return (
    <form action={action} className="grid gap-4" onSubmit={(e) => { if (!confirm('Delete your account permanently? This cannot be undone.')) e.preventDefault(); }}>
      <p className="text-[15px] text-muted">This permanently deletes your account and download history. Purchase records are kept anonymously for tax purposes. Paid downloads will no longer be available to you.</p>
      <Field label='Type "DELETE" to confirm' name="confirm" autoComplete="off" error={state?.errors?.confirm} />
      {state?.message && <Notice>{state.message}</Notice>}
      <div><Submit className="btn bg-error text-white hover:bg-[#a3202f]" pendingText="Deleting…">Delete my account</Submit></div>
    </form>
  );
}
