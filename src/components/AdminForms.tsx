'use client';
import { useActionState } from 'react';
import { uploadVersion, grantAccess } from '@/app/admin/actions';
import type { FormState } from '@/app/actions';
import { Field, Notice, Submit } from './Form';

type P = { slug: string; name: string };

export function UploadForm({ products }: { products: P[] }) {
  const [state, action] = useActionState<FormState, FormData>(uploadVersion, null);
  return (
    <form action={action} className="grid gap-4">
      <Field as="select" label="Product" name="product">{products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</Field>
      <Field label="Version" name="version" placeholder="1.4.8" error={state?.errors?.version} />
      <div>
        <label htmlFor="f-file" className="field-label">Plugin ZIP</label>
        <input id="f-file" name="file" type="file" accept=".zip,application/zip" className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-tint file:px-5 file:py-2.5 file:font-semibold file:text-purple" />
        {state?.errors?.file && <p className="field-error">{state.errors.file}</p>}
      </div>
      <Field as="textarea" label="Release notes" name="notes" />
      {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
      <div><Submit pendingText="Uploading…">Upload and set as latest</Submit></div>
    </form>
  );
}

export function GrantForm({ products }: { products: P[] }) {
  const [state, action] = useActionState<FormState, FormData>(grantAccess, null);
  return (
    <form action={action} className="grid gap-4">
      <Field label="Customer email" name="email" type="email" error={state?.errors?.email} />
      <Field as="select" label="Product" name="product">{products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</Field>
      {state?.message && <Notice ok={state.ok}>{state.message}</Notice>}
      <div><Submit className="btn btn-outline" pendingText="Granting…">Grant access</Submit></div>
    </form>
  );
}
