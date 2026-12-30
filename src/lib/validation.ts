import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email address.').max(254);
export const passwordSchema = z.string().min(10, 'Use at least 10 characters.').max(128);

export const signupSchema = z.object({
  name: z.string().trim().max(80).optional().default(''),
  email: emailSchema,
  password: passwordSchema,
  marketing: z.boolean().default(false),
});
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Enter your password.') });
export const waitlistSchema = z.object({ email: emailSchema, product: z.string().max(60).optional().default('') });
export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(80),
  email: emailSchema,
  topic: z.string().trim().min(1).max(60),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters).').max(5000),
});

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}
