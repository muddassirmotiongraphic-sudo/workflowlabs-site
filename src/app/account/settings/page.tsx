import { getSessionUser } from '@/lib/viewer';
import { supabaseServer } from '@/lib/supabase/server';
import { ProfileForm, EmailForm, PasswordForm, DeleteForm } from '@/components/SettingsForms';

export const metadata = { title: 'Settings' };

export default async function Settings() {
  const user = (await getSessionUser())!;
  const { data: profile } = await (await supabaseServer()).from('profiles').select('marketing_opt_in').eq('id', user.id).maybeSingle();
  return (
    <div className="grid max-w-3xl gap-6">
      <Card title="Profile"><ProfileForm name={user.name} marketing={Boolean(profile?.marketing_opt_in)} /></Card>
      <Card title="Email address"><EmailForm email={user.email} /></Card>
      <Card title="Password"><PasswordForm /></Card>
      <Card title="Delete account" danger><DeleteForm /></Card>
    </div>
  );
}

function Card({ title, children, danger }: { title: string; children: React.ReactNode; danger?: boolean }) {
  return <section className={`card p-7 ${danger ? 'border-[#f3c7cd]' : ''}`}><h2 className="t-3 mb-5">{title}</h2>{children}</section>;
}
