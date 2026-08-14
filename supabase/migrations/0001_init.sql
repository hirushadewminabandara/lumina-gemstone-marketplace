-- Lumina Vault: initial schema.
-- Security model: RLS is ENABLED on every table. The client (Expo app) connects
-- with the anon key + the user's JWT; policies scope every read/write to
-- auth.uid(). The service_role key is used ONLY inside Edge Functions
-- (create-checkout, stripe-webhook) where RLS bypass is genuinely required.

-- ============ Catalog ============
create table public.gems (
  slug text primary key,              -- matches GemData.ts id (e.g. 'gem_001')
  name text not null,
  type text not null,
  price numeric not null check (price >= 0),
  carat numeric not null check (carat > 0),
  clarity text not null,
  color_grade text not null,
  color_swatch_hex text not null,
  cut_grade text not null default 'Ideal',
  origin text not null,
  certificate_number text not null,
  cert_type text not null default 'GIA',
  description text not null default '',
  seller_name text not null default 'Lumina Vault Reserve',
  is_seller_listing boolean not null default false,
  seller_id uuid references auth.users(id) on delete set null,
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.gems enable row level security;

create policy "gems_select_all" on public.gems
  for select using (true);

create policy "gems_insert_own_listing" on public.gems
  for insert with check (is_seller_listing = true and auth.uid() = seller_id);

create policy "gems_update_own_listing" on public.gems
  for update using (auth.uid() = seller_id) with check (auth.uid() = seller_id);

create policy "gems_delete_own_listing" on public.gems
  for delete using (auth.uid() = seller_id);

-- ============ Favorites ============
create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  gem_slug text not null references public.gems(slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, gem_slug)
);

alter table public.favorites enable row level security;

create policy "favorites_select_own" on public.favorites
  for select using (auth.uid() = user_id);

create policy "favorites_insert_own" on public.favorites
  for insert with check (auth.uid() = user_id);

create policy "favorites_delete_own" on public.favorites
  for delete using (auth.uid() = user_id);

-- ============ Purchases ============
-- Rows are created and updated ONLY by the create-checkout / stripe-webhook Edge
-- Functions (service role). The client can only read its own rows.
create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  gem_slug text not null references public.gems(slug),
  stripe_session_id text unique,
  amount numeric not null check (amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'abandoned')),
  created_at timestamptz not null default now()
);

alter table public.purchases enable row level security;

create policy "purchases_select_own" on public.purchases
  for select using (auth.uid() = user_id);

-- ============ Certificates ============
-- Issued only by the stripe-webhook Edge Function after payment confirmation.
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  gem_slug text not null references public.gems(slug),
  purchase_id uuid references public.purchases(id) on delete set null,
  report_no text unique not null,
  issued_at timestamptz not null default now()
);

alter table public.certificates enable row level security;

create policy "certificates_select_own" on public.certificates
  for select using (auth.uid() = user_id);
