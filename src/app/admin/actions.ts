'use server';
import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { getSessionUser } from '@/lib/viewer';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { products } from '@/content/products';
import { emailSchema } from '@/lib/validation';
import type { FormState } from '@/app/actions';

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user?.isAdmin) throw new Error('Not allowed');
  return user;
}

export async function uploadVersion(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = String(form.get('product') || '');
  const version = String(form.get('version') || '').trim();
  const notes = String(form.get('notes') || '').trim();
  const file = form.get('file');
  if (!products.some((p) => p.slug === slug)) return { ok: false, message: 'Choose a product.' };
  if (!/^\d+\.\d+\.\d+$/.test(version)) return { ok: false, errors: { version: 'Use a version like 1.4.8.' } };
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith('.zip') || file.size === 0) return { ok: false, errors: { file: 'Choose a .zip file.' } };
  if (file.size > 200 * 1024 * 1024) return { ok: false, errors: { file: 'Maximum 200 MB.' } };

  const bytes = Buffer.from(await file.arrayBuffer());
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const path = `${slug}/${version}/${slug}-${version}.zip`;
  const db = supabaseAdmin();
  const up = await db.storage.from('plugin-files').upload(path, bytes, { contentType: 'application/zip', upsert: true });
  if (up.error) return { ok: false, message: `Upload failed: ${up.error.message}` };
  await db.from('product_versions').update({ is_latest: false }).eq('product_slug', slug);
  const { error } = await db.from('product_versions').upsert({ product_slug: slug, version, storage_path: path, size_bytes: file.size, sha256, release_notes: notes, is_latest: true, released_at: new Date().toISOString() }, { onConflict: 'product_slug,version' });
  if (error) return { ok: false, message: error.message };
  revalidatePath('/admin');
  return { ok: true, message: `Uploaded ${slug} v${version}. It is now the latest download. Remember to add release notes to src/content/products.ts too.` };
}

export async function grantAccess(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const email = emailSchema.safeParse(form.get('email'));
  const slug = String(form.get('product') || '');
  if (!email.success) return { ok: false, errors: { email: 'Enter a valid email.' } };
  const db = supabaseAdmin();
  const { data: userId } = await db.rpc('user_id_by_email', { p_email: email.data });
  if (!userId) return { ok: false, message: 'No account with that email. Ask them to sign up first.' };
  const { error } = await db.from('entitlements').upsert({ user_id: userId, product_slug: slug, source: 'grant', status: 'active' }, { onConflict: 'user_id,product_slug' });
  if (error) return { ok: false, message: error.message };
  revalidatePath('/admin');
  return { ok: true, message: `Access to ${slug} granted to ${email.data}.` };
}
