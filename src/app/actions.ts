'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { authConfigured, adminConfigured, paymentsConfigured, env } from '@/lib/env';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getSessionUser } from '@/lib/viewer';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { safeNext } from '@/lib/safe-next';
import { site } from '@/lib/site';
import { sendEmail } from '@/lib/email';
import { createCheckout } from '@/lib/lemonsqueezy';
import { getProduct, products, comingSoon } from '@/content/products';
import { signupSchema, loginSchema, emailSchema, passwordSchema, waitlistSchema, contactSchema, fieldErrors } from '@/lib/validation';

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

const notConfigured: FormState = { ok: false, message: 'Accounts are not connected yet. Please try again soon.' };
const tooMany: FormState = { ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' };

async function ip() {
  return clientIp(await headers());
}
async function origin() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_SITE_URL || `${h.get('x-forwarded-proto') || 'http'}://${h.get('host')}`;
}

/* ---------- Auth ---------- */

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const values = { name: String(form.get('name') || ''), email: String(form.get('email') || '') };
  const parsed = signupSchema.safeParse({ ...values, password: form.get('password'), marketing: form.get('marketing') === 'on' });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values };
  if (!authConfigured()) return { ...notConfigured, values };
  if (!rateLimit(`signup:${await ip()}`) || !rateLimit(`signup:${parsed.data.email}`)) return { ...tooMany, values };

  const next = safeNext(String(form.get('next') || ''), '/account');
  const buy = form.get('buy') === '1' ? '&buy=1' : '';
  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { name: parsed.data.name, marketing_opt_in: parsed.data.marketing },
      emailRedirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}${buy}`,
    },
  });
  if (error) {
    const taken = /registered|exists/i.test(error.message);
    return { ok: false, message: taken ? 'An account with this email already exists. Try signing in.' : 'We could not create your account. Please try again.', values };
  }
  if (data.session) redirect(buy ? `${next}${next.includes('?') ? '&' : '?'}buy=1` : next);
  redirect(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const values = { email: String(form.get('email') || '') };
  const parsed = loginSchema.safeParse({ email: form.get('email'), password: form.get('password') });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values };
  if (!authConfigured()) return { ...notConfigured, values };
  if (!rateLimit(`login:${await ip()}`, 10) || !rateLimit(`login:${parsed.data.email}`)) return { ...tooMany, values };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const unverified = /confirm/i.test(error.message);
    return { ok: false, message: unverified ? 'Check your inbox to verify your email first.' : "That email and password don't match.", values };
  }
  const next = safeNext(String(form.get('next') || ''), '/account');
  const buy = form.get('buy') === '1' ? `${next.includes('?') ? '&' : '?'}buy=1` : '';
  redirect(next + buy);
}

export async function signInWithGoogle(form: FormData) {
  if (!authConfigured()) redirect('/login?error=not-configured');
  const next = safeNext(String(form.get('next') || ''), '/account');
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}` } });
  redirect(data.url || '/login?error=oauth');
}

export async function resendVerification(_: FormState, form: FormData): Promise<FormState> {
  if (!authConfigured()) return notConfigured;
  const user = await getSessionUser();
  const email = user?.email || String(form.get('email') || '');
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, message: 'Enter a valid email address.' };
  if (!rateLimit(`resend:${parsed.data}`, 3)) return tooMany;
  const supabase = await supabaseServer();
  await supabase.auth.resend({ type: 'signup', email: parsed.data, options: { emailRedirectTo: `${await origin()}/auth/callback` } });
  return { ok: true, message: 'Verification email sent. Check your inbox (and spam folder).' };
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(form.get('email'));
  if (!parsed.success) return { ok: false, errors: { email: 'Enter a valid email address.' } };
  if (!authConfigured()) return notConfigured;
  if (!rateLimit(`reset:${await ip()}`) || !rateLimit(`reset:${parsed.data}`, 3)) return tooMany;
  const supabase = await supabaseServer();
  await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${await origin()}/auth/callback?next=/reset-password` });
  // Same message whether or not the account exists, so emails can't be probed.
  return { ok: true, message: 'If an account exists for that email, a reset link is on its way.' };
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = passwordSchema.safeParse(form.get('password'));
  if (!parsed.success) return { ok: false, errors: { password: parsed.error.issues[0].message } };
  if (form.get('password') !== form.get('confirm')) return { ok: false, errors: { confirm: "Passwords don't match." } };
  if (!authConfigured()) return notConfigured;
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) return { ok: false, message: 'Your reset link has expired. Request a new one.' };
  return { ok: true, message: 'Password updated.' };
}

/* ---------- Account settings ---------- */

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const name = String(form.get('name') || '').trim().slice(0, 80);
  const marketing = form.get('marketing') === 'on';
  const supabase = await supabaseServer();
  const { error } = await supabase.from('profiles').update({ name, marketing_opt_in: marketing }).eq('id', user.id);
  revalidatePath('/account', 'layout');
  return error ? { ok: false, message: 'Could not save. Please try again.' } : { ok: true, message: 'Saved.' };
}

export async function changeEmail(_: FormState, form: FormData): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const parsed = emailSchema.safeParse(form.get('email'));
  if (!parsed.success) return { ok: false, errors: { email: 'Enter a valid email address.' } };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.updateUser({ email: parsed.data }, { emailRedirectTo: `${await origin()}/auth/callback?next=/account/settings` });
  return error ? { ok: false, message: 'Could not change email. It may already be in use.' } : { ok: true, message: 'Check both inboxes to confirm the change.' };
}

export async function deleteAccount(_: FormState, form: FormData): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (String(form.get('confirm')).trim().toUpperCase() !== 'DELETE') return { ok: false, errors: { confirm: 'Type DELETE to confirm.' } };
  if (!adminConfigured()) return notConfigured;
  const admin = supabaseAdmin();
  // Orders stay for tax records, without the link to this account.
  await admin.from('orders').update({ user_id: null }).eq('user_id', user.id);
  const { error } = await admin.auth.admin.deleteUser(user.id); // cascades to profile, entitlements, downloads
  if (error) return { ok: false, message: 'Could not delete your account. Please email us.' };
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect('/?deleted=1');
}

/* ---------- Checkout ---------- */

export async function startCheckout(slug: string): Promise<{ url?: string; error?: string }> {
  const user = await getSessionUser();
  if (!user) return { error: 'Please sign in first.' };
  if (!user.verified) return { error: 'Verify your email before buying.' };
  const product = getProduct(slug);
  if (!product || product.price.type !== 'paid') return { error: 'This product is not for sale.' };
  if (user.owned.includes(slug)) return { error: 'You already own this.' };
  if (!paymentsConfigured()) return { error: 'Checkout is not connected yet. Please try again soon.' };
  const variantId = process.env[product.price.lemonVariantEnv];
  if (!variantId) return { error: 'Checkout is not set up for this product yet.' };
  if (!rateLimit(`checkout:${user.id}`, 10)) return { error: 'Too many attempts. Please wait a moment.' };
  try {
    const url = await createCheckout({ variantId, email: user.email, userId: user.id, productSlug: slug, redirectUrl: `${await origin()}/account?purchase=success&product=${slug}` });
    return { url };
  } catch {
    return { error: 'Checkout could not start. Please try again.' };
  }
}

/* ---------- Waitlist and contact ---------- */

export async function joinWaitlist(_: FormState, form: FormData): Promise<FormState> {
  if (form.get('website')) return { ok: true, message: "You're on the list." }; // honeypot
  const user = await getSessionUser();
  const parsed = waitlistSchema.safeParse({ email: user?.email || form.get('email'), product: form.get('product') || '' });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  if (!rateLimit(`waitlist:${await ip()}`, 8)) return tooMany;
  if (!adminConfigured()) return { ok: false, message: 'The waitlist is not connected yet. Email us at ' + site.email + ' instead.' };
  const product = parsed.data.product && [...products, ...comingSoon].some((p) => p.slug === parsed.data.product) ? parsed.data.product : '';
  const { error } = await supabaseAdmin().from('waitlist').upsert({ email: parsed.data.email, user_id: user?.id || null, product_slug: product }, { onConflict: 'email,product_slug', ignoreDuplicates: true });
  if (error) return { ok: false, message: 'Something went wrong. Please try again.' };
  await sendEmail({ to: parsed.data.email, subject: "You're on the Workflow Labs list", text: `Thanks for joining. We'll email you once when something new ships — no spam.\n\nWorkflow Labs\n${site.url}` });
  return { ok: true, message: "You're on the list. We'll email you when it ships." };
}

export async function sendContact(_: FormState, form: FormData): Promise<FormState> {
  const values = Object.fromEntries(['name', 'email', 'topic', 'message'].map((k) => [k, String(form.get(k) || '')]));
  if (form.get('website')) return { ok: true, message: 'Thanks — your message is on its way.' }; // honeypot
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values };
  if (!rateLimit(`contact:${await ip()}`, 5)) return { ...tooMany, values };
  const d = parsed.data;
  const sent = await sendEmail({ to: env.contactTo, replyTo: d.email, subject: `[${d.topic}] Message from ${d.name}`, text: `${d.message}\n\n— ${d.name} <${d.email}>` });
  if (!sent) return { ok: false, message: `We couldn't send that right now. Please email ${site.email} directly.`, values };
  await sendEmail({ to: d.email, subject: 'We got your message', text: `Hi ${d.name},\n\nThanks for getting in touch. We usually reply within two working days.\n\nWorkflow Labs` });
  return { ok: true, message: 'Thanks — your message is on its way. We usually reply within two working days.' };
}
