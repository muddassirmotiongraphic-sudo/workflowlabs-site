import type { Metadata } from 'next';
import { AuthShell } from '@/components/AuthShell';
import { ForgotForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } };

export default function ForgotPage() {
  return <AuthShell title="Reset your **password**" lede="Enter your email and we'll send you a reset link."><ForgotForm /></AuthShell>;
}
