// Central place to check which services are configured. The public site works
// with none of them; accounts, downloads and payments need their keys.
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  lemonApiKey: process.env.LEMONSQUEEZY_API_KEY || '',
  lemonStoreId: process.env.LEMONSQUEEZY_STORE_ID || '',
  lemonWebhookSecret: process.env.LEMONSQUEEZY_WEBHOOK_SECRET || '',
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'Workflow Labs <hello@workflowlabs.store>',
  contactTo: process.env.CONTACT_TO || 'hello@workflowlabs.store',
  ipSalt: process.env.IP_HASH_SALT || 'dev-salt-change-me',
};

export const authConfigured = () => Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const adminConfigured = () => authConfigured() && Boolean(env.supabaseServiceKey);
export const paymentsConfigured = () => Boolean(env.lemonApiKey && env.lemonStoreId);
export const emailConfigured = () => Boolean(env.resendApiKey);
