-- Workflow Labs: accounts, entitlements, orders, downloads, waitlist.
-- Run with `supabase db push` (or paste into the Supabase SQL editor).

-- ---------- Tables ----------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  marketing_opt_in boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.product_versions (
  id bigint generated always as identity primary key,
  product_slug text not null,
  version text not null,
  storage_path text not null,
  size_bytes bigint not null default 0,
  sha256 text,
  release_notes text not null default '',
  is_latest boolean not null default false,
  released_at timestamptz not null default now(),
  unique (product_slug, version)
);
create unique index product_versions_one_latest on public.product_versions (product_slug) where is_latest;

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  lemon_order_id text not null unique,
  product_slug text not null,
  amount_cents integer not null default 0,
  currency text not null default 'USD',
  status text not null check (status in ('paid', 'refunded')),
  receipt_url text,
  created_at timestamptz not null default now()
);
create index orders_email on public.orders (lower(email));

create table public.entitlements (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_slug text not null,
  source text not null check (source in ('free', 'purchase', 'grant')),
  order_id text references public.orders(lemon_order_id) on delete set null,
  status text not null default 'active' check (status in ('active', 'revoked')),
  created_at timestamptz not null default now(),
  unique (user_id, product_slug)
);

create table public.webhook_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

create table public.downloads (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_slug text not null,
  version text not null,
  ip_hash text,
  created_at timestamptz not null default now()
);
create index downloads_user on public.downloads (user_id, created_at desc);

create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null,
  user_id uuid references auth.users(id) on delete set null,
  product_slug text not null default '', -- '' = "anything new"
  created_at timestamptz not null default now(),
  unique (email, product_slug) -- emails are stored lower-case
);

-- ---------- Row Level Security ----------
-- Users read only their own rows. All writes go through the server with the service-role key,
-- except a user editing their own profile name and email preference.

alter table public.profiles enable row level security;
alter table public.product_versions enable row level security;
alter table public.orders enable row level security;
alter table public.entitlements enable row level security;
alter table public.webhook_events enable row level security;
alter table public.downloads enable row level security;
alter table public.waitlist enable row level security;

create policy "own profile: read" on public.profiles for select using (auth.uid() = id);
create policy "own profile: update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "versions: read by signed-in users" on public.product_versions for select to authenticated using (true);
create policy "own orders: read" on public.orders for select using (auth.uid() = user_id);
create policy "own entitlements: read" on public.entitlements for select using (auth.uid() = user_id);
create policy "own downloads: read" on public.downloads for select using (auth.uid() = user_id);
-- webhook_events and waitlist: no policies → only the service role can access them.

-- Users must not be able to make themselves admin.
revoke update on public.profiles from authenticated;
grant update (name, marketing_opt_in) on public.profiles to authenticated;

-- ---------- Functions and triggers ----------

-- Create a profile for every new user, and link purchases made before they signed up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, marketing_opt_in)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), coalesce((new.raw_user_meta_data->>'marketing_opt_in')::boolean, false))
  on conflict (id) do nothing;
  perform public.link_pending_orders(new.id, new.email);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.link_pending_orders(p_user uuid, p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.orders set user_id = p_user where user_id is null and lower(email) = lower(p_email);
  insert into public.entitlements (user_id, product_slug, source, order_id, status)
  select p_user, o.product_slug, 'purchase', o.lemon_order_id, 'active'
  from public.orders o
  where o.user_id = p_user and o.status = 'paid'
  on conflict (user_id, product_slug) do update set status = 'active', order_id = excluded.order_id;
end $$;

-- Look up a user by email (used by the payment webhook and admin). Service role only.
create or replace function public.user_id_by_email(p_email text)
returns uuid language sql security definer set search_path = public, auth as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1;
$$;

revoke all on function public.user_id_by_email(text) from public, anon, authenticated;
revoke all on function public.link_pending_orders(uuid, text) from public, anon, authenticated;
grant execute on function public.user_id_by_email(text) to service_role;
grant execute on function public.link_pending_orders(uuid, text) to service_role;

-- ---------- Storage ----------
-- Private bucket for plugin ZIPs. No public policies: files are only reachable through
-- 60-second signed URLs created by the server after the access checks.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('plugin-files', 'plugin-files', false, 209715200, array['application/zip', 'application/x-zip-compressed'])
on conflict (id) do nothing;
