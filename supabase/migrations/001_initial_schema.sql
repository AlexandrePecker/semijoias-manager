-- ================================================================
-- Semijoias Manager – Initial Schema
-- Run this in Supabase SQL Editor (Settings → SQL Editor → New Query)
-- ================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------
-- Categories
-- ----------------------------------------------------------------
create table if not exists categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- Products
-- ----------------------------------------------------------------
create table if not exists products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  price       numeric(10, 2) not null check (price > 0),
  category_id uuid references categories (id) on delete set null,
  images      text[] not null default '{}',
  stock       integer not null default 0 check (stock >= 0),
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists idx_products_active on products (active);
create index if not exists idx_products_category on products (category_id);

-- Auto-update updated_at trigger
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_updated_at
  before update on products
  for each row execute function update_updated_at();

-- ----------------------------------------------------------------
-- Sales
-- ----------------------------------------------------------------
create table if not exists sales (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid references products (id) on delete set null,
  product_name   text not null,                          -- denormalized history
  quantity       integer not null default 1 check (quantity > 0),
  unit_price     numeric(10, 2) not null check (unit_price > 0),
  total_price    numeric(10, 2) not null,
  customer_name  text,
  customer_phone text,
  notes          text,
  sold_at        timestamptz not null default now()
);

create index if not exists idx_sales_product on sales (product_id);
create index if not exists idx_sales_sold_at on sales (sold_at desc);

-- ----------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------

-- Products: public read, authenticated write
alter table products enable row level security;

create policy "products_public_read"
  on products for select
  using (active = true);

create policy "products_admin_all"
  on products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Allow authenticated users to read all (including inactive)
create policy "products_admin_read_all"
  on products for select
  using (auth.role() = 'authenticated');

-- Categories: public read, authenticated write
alter table categories enable row level security;

create policy "categories_public_read"
  on categories for select
  using (true);

create policy "categories_admin_all"
  on categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Sales: authenticated only
alter table sales enable row level security;

create policy "sales_admin_all"
  on sales for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------
-- Supabase Storage – product-images bucket
-- ----------------------------------------------------------------
-- Run in Supabase dashboard: Storage → New Bucket → "product-images" (public)
-- Or via API:
-- insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);

-- ----------------------------------------------------------------
-- Seed – default categories
-- ----------------------------------------------------------------
insert into categories (name) values
  ('Anéis'),
  ('Brincos'),
  ('Colares'),
  ('Pulseiras'),
  ('Conjuntos'),
  ('Outros')
on conflict (name) do nothing;
