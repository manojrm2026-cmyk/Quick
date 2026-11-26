-- ============================================================================
-- QUICK SUPERMARKET - Complete PostgreSQL + Supabase Schema, RLS & Storage
-- Run this entire script inside Supabase SQL Editor (Dashboard -> SQL Editor)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE (extends auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active = true
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  icon text not null default '🛒',
  image_url text default '',
  description text default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  brand text not null default '',
  description text not null default '',
  image_url text default '',
  gallery_urls jsonb not null default '[]'::jsonb,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_todays_deal boolean not null default false,
  is_best_seller boolean not null default false,
  is_recommended boolean not null default false,
  rating_avg numeric(3,2) not null default 0.00,
  rating_count integer not null default 0,
  sales_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_brand on public.products(brand);
create index if not exists idx_products_available on public.products(is_available);

-- ----------------------------------------------------------------------------
-- 4. PRODUCT VARIANTS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  original_price numeric(10,2) not null check (original_price >= 0),
  discounted_price numeric(10,2) not null check (discounted_price >= 0),
  discount_percent integer generated always as (
    case
      when original_price > 0 and discounted_price < original_price
      then round(((original_price - discounted_price) / original_price) * 100)::integer
      else 0
    end
  ) stored,
  stock integer not null default 0 check (stock >= 0),
  sku text default '',
  is_default boolean not null default false,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_variants_product on public.product_variants(product_id);

-- ----------------------------------------------------------------------------
-- 5. ADDRESSES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  house_number text not null,
  area text not null,
  city text not null,
  state text not null,
  pincode varchar(6) not null,
  landmark text default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_addresses_user on public.addresses(user_id);

-- ----------------------------------------------------------------------------
-- 6. CART ITEMS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, variant_id)
);

-- ----------------------------------------------------------------------------
-- 7. WISHLIST ITEMS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- ----------------------------------------------------------------------------
-- 8. DELIVERY & STORE SETTINGS TABLE (Single config row id = 1)
--    All business/contact values stay empty until Admin configures them.
-- ----------------------------------------------------------------------------
create table if not exists public.delivery_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'QUICK SUPERMARKET',
  tagline text not null default 'Your Daily Needs, Delivered Fast!',
  shop_address text not null default '',
  support_phone text not null default '',
  support_email text not null default '',
  support_hours text not null default '',
  gst_number text not null default '',
  delivery_charge numeric(10,2) not null default 0,
  free_delivery_above numeric(10,2) not null default 0,
  min_order_amount numeric(10,2) not null default 0,
  estimated_delivery_text text not null default 'Same-day local home delivery',
  delivery_timings text not null default '',
  is_store_open boolean not null default true,
  custom_logo_url text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.delivery_settings (id) values (1) on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 9. SERVICEABLE PINCODES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.serviceable_pincodes (
  id uuid primary key default gen_random_uuid(),
  pincode varchar(6) not null unique,
  area_name text not null,
  city text not null default '',
  state text not null default '',
  delivery_charge_override numeric(10,2),
  estimated_time text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. ORDERS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'Order Placed' check (
    status in (
      'Order Placed',
      'Order Confirmed',
      'Preparing Your Order',
      'Ready for Delivery',
      'Out for Delivery',
      'Delivered',
      'Cancelled'
    )
  ),
  payment_method text not null check (payment_method in ('COD', 'UPI', 'DEBIT_CARD', 'CREDIT_CARD')),
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'paid', 'failed', 'refunded', 'cod_pending', 'cod_collected')
  ),
  subtotal numeric(10,2) not null default 0,
  discount_total numeric(10,2) not null default 0,
  delivery_charge numeric(10,2) not null default 0,
  total_amount numeric(10,2) not null default 0,
  delivery_address jsonb not null,
  delivery_instructions text default '',
  pincode varchar(6) not null,
  estimated_delivery text default '',
  cancel_reason text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created on public.orders(created_at desc);

-- ----------------------------------------------------------------------------
-- 11. ORDER ITEMS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_label text not null,
  brand text default '',
  image_url text default '',
  unit_original_price numeric(10,2) not null,
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- ----------------------------------------------------------------------------
-- 12. PAYMENTS TABLE (Never store card numbers or CVV)
-- ----------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  method text not null check (method in ('COD', 'UPI', 'DEBIT_CARD', 'CREDIT_CARD')),
  provider text not null check (provider in ('cod', 'razorpay')),
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  amount numeric(10,2) not null,
  currency text not null default 'INR',
  status text not null default 'created' check (
    status in ('created', 'authorized', 'captured', 'failed', 'cod_pending', 'cod_collected', 'refunded')
  ),
  error_description text default '',
  raw_payload jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_order on public.payments(order_id);
create index if not exists idx_payments_rzp_order on public.payments(razorpay_order_id);

-- ----------------------------------------------------------------------------
-- 13. REVIEWS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text default '',
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create or replace function public.refresh_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_product uuid;
begin
  target_product := coalesce(new.product_id, old.product_id);
  update public.products
  set
    rating_avg = coalesce((select round(avg(rating)::numeric, 2) from public.reviews where product_id = target_product), 0),
    rating_count = (select count(*) from public.reviews where product_id = target_product)
  where id = target_product;
  return null;
end;
$$;

drop trigger if exists trg_refresh_product_rating on public.reviews;
create trigger trg_refresh_product_rating
  after insert or update or delete on public.reviews
  for each row execute procedure public.refresh_product_rating();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.addresses enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.delivery_settings enable row level security;
alter table public.serviceable_pincodes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;

-- Profiles: Users read/update own non-role fields; Admin reads/updates all
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and is_active = (select p.is_active from public.profiles p where p.id = auth.uid())
  );

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
  for update using (public.is_admin());

-- Public catalog tables: Everyone reads active/all; Admin manages
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories for select using (true);
drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all" on public.categories for all using (public.is_admin());

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products for select using (true);
drop policy if exists "products_admin_all" on public.products;
create policy "products_admin_all" on public.products for all using (public.is_admin());

drop policy if exists "variants_public_read" on public.product_variants;
create policy "variants_public_read" on public.product_variants for select using (true);
drop policy if exists "variants_admin_all" on public.product_variants;
create policy "variants_admin_all" on public.product_variants for all using (public.is_admin());

drop policy if exists "delivery_settings_public_read" on public.delivery_settings;
create policy "delivery_settings_public_read" on public.delivery_settings for select using (true);
drop policy if exists "delivery_settings_admin_all" on public.delivery_settings;
create policy "delivery_settings_admin_all" on public.delivery_settings for all using (public.is_admin());

drop policy if exists "pincodes_public_read" on public.serviceable_pincodes;
create policy "pincodes_public_read" on public.serviceable_pincodes for select using (true);
drop policy if exists "pincodes_admin_all" on public.serviceable_pincodes;
create policy "pincodes_admin_all" on public.serviceable_pincodes for all using (public.is_admin());

-- Addresses, Cart, Wishlist: Strictly owner only
drop policy if exists "addresses_owner_all" on public.addresses;
create policy "addresses_owner_all" on public.addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cart_owner_all" on public.cart_items;
create policy "cart_owner_all" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "wishlist_owner_all" on public.wishlist_items;
create policy "wishlist_owner_all" on public.wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders, Order Items, Payments: Customer reads own; Admin reads/updates
-- (Inserts & stock mutations go through backend Service Role API so client cannot forge totals)
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders
  for update using (public.is_admin());

drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin" on public.order_items
  for select using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

drop policy if exists "payments_select_own_or_admin" on public.payments;
create policy "payments_select_own_or_admin" on public.payments
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "payments_admin_update" on public.payments;
create policy "payments_admin_update" on public.payments
  for update using (public.is_admin());

-- Reviews: Public read, authenticated users insert/update/delete own
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews for select using (true);
drop policy if exists "reviews_owner_write" on public.reviews;
create policy "reviews_owner_write" on public.reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKET FOR PRODUCT IMAGES & STORE ASSETS
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());

-- ----------------------------------------------------------------------------
-- SEED THE 18 OFFICIAL GROCERY CATEGORIES
-- ----------------------------------------------------------------------------
insert into public.categories (name, slug, icon, description, sort_order) values
  ('Fruits', 'fruits', '🍎', 'Fresh seasonal fruits & exotic produce', 1),
  ('Vegetables', 'vegetables', '🥦', 'Farm-fresh daily vegetables & leafy greens', 2),
  ('Rice and Rice Products', 'rice-and-rice-products', '🍚', 'Basmati, Sona Masoori, Poha, Idli Rava & more', 3),
  ('Dal and Pulses', 'dal-and-pulses', '🫘', 'Toor, Moong, Chana, Urad, Rajma & whole pulses', 4),
  ('Atta and Flour', 'atta-and-flour', '🌾', 'Whole wheat chakki atta, besan, maida & millets', 5),
  ('Milk and Dairy Products', 'milk-and-dairy-products', '🥛', 'Fresh milk, curd, paneer, butter, ghee & cheese', 6),
  ('Snacks and Biscuits', 'snacks-and-biscuits', '🍪', 'Namkeen, chips, biscuits, cookies & rusks', 7),
  ('Chocolates and Sweets', 'chocolates-and-sweets', '🍫', 'Chocolates, Indian mithai, candies & dessert mixes', 8),
  ('Cold Drinks and Juices', 'cold-drinks-and-juices', '🧃', 'Soft drinks, fruit juices, lassi & energy drinks', 9),
  ('Cooking Oil', 'cooking-oil', '🫗', 'Mustard, sunflower, groundnut, coconut & olive oil', 10),
  ('Spices and Masala', 'spices-and-masala', '🌶️', 'Whole spices, grounded powders & blended masalas', 11),
  ('Personal Care', 'personal-care', '🧴', 'Bath, hair care, oral care, skin care & grooming', 12),
  ('Cleaning Products', 'cleaning-products', '🧹', 'Detergents, dishwash, floor & surface cleaners', 13),
  ('Household Products', 'household-products', '🏠', 'Kitchen foils, tissues, batteries, bulbs & storage', 14),
  ('Baby Products', 'baby-products', '👶', 'Diapers, baby wipes, baby food & gentle skin care', 15),
  ('Frozen Foods', 'frozen-foods', '❄️', 'Frozen peas, snacks, parathas & ice creams', 16),
  ('Breakfast Products', 'breakfast-products', '🥣', 'Oats, cornflakes, muesli, jams, honey & spreads', 17),
  ('Tea and Coffee', 'tea-and-coffee', '☕', 'Assam & Darjeeling tea, green tea & filter coffee', 18)
on conflict (slug) do nothing;
