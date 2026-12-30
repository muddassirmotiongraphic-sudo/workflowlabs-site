'use client';
import { useActionState } from 'react';
import { sendContact, type FormState } from '@/app/actions';
import { Field, Honeypot, Notice, Submit } from './Form';

export function ContactForm({ topics, initialTopic }: { topics: string[]; initialTopic?: string }) {
  const [state, action] = useActionState<FormState, FormData>(sendContact, null);
  if (state?.ok) return <Notice ok>{state.message}</Notice>;
  const v = state?.values || {};
  const e = state?.errors || {};
  return (
    <form action={action} className="relative grid gap-5" noValidate>
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" defaultValue={v.name} error={e.name} required />
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={v.email} error={e.email} required />
      </div>
      <Field as="select" label="Topic" name="topic" defaultValue={v.topic || initialTopic || 'General'} error={e.topic}>
        {topics.map((t) => <option key={t}>{t}</option>)}
      </Field>
      <Field as="textarea" label="Message" name="message" defaultValue={v.message} error={e.message} required />
      {state?.message && <Notice>{state.message}</Notice>}
      <div><Submit pendingText="Sending…">Send message</Submit></div>
    </form>
  );
}
