create extension if not exists pgcrypto;

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  title text not null,
  category text not null,
  description text not null default '',
  details text not null default '',
  price_ghs numeric(12, 2) not null check (price_ghs > 0),
  image_url text not null default '',
  image_alt text not null default '',
  price_confirmed boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference varchar(32) not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  sms_consent boolean not null default false,
  address_line text not null,
  city text not null,
  region text not null,
  delivery_notes text not null default '',
  subtotal_ghs numeric(12, 2) not null check (subtotal_ghs > 0),
  delivery_fee_ghs numeric(12, 2) not null default 0 check (delivery_fee_ghs >= 0),
  total_ghs numeric(12, 2) not null check (total_ghs > 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'processing', 'out_for_delivery', 'delivered', 'cancelled', 'payment_failed')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_checkout_id text,
  payment_transaction_id text,
  vehicle_registration text,
  driver_phone text,
  last_payment_check_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_title text not null,
  quantity integer not null check (quantity > 0),
  unit_price_ghs numeric(12, 2) not null check (unit_price_ghs > 0),
  line_total_ghs numeric(12, 2) not null check (line_total_ghs > 0)
);

create table if not exists public.sms_notifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  notification_type text not null check (notification_type in ('owner_order', 'customer_delivered')),
  recipient_phone text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, notification_type)
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

create or replace function public.claim_payment_reconciliation(p_reference text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed integer;
begin
  update public.orders
  set last_payment_check_at = now()
  where reference = p_reference
    and payment_status = 'pending'
    and created_at < now() - interval '5 minutes'
    and (last_payment_check_at is null or last_payment_check_at < now() - interval '5 minutes');
  get diagnostics claimed = row_count;
  return claimed = 1;
end;
$$;
revoke all on function public.claim_payment_reconciliation(text) from public, anon, authenticated;
grant execute on function public.claim_payment_reconciliation(text) to service_role;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists sms_notifications_set_updated_at on public.sms_notifications;
create trigger sms_notifications_set_updated_at
  before update on public.sms_notifications
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.sms_notifications enable row level security;

drop policy if exists "Anyone can view active products" on public.products;
create policy "Anyone can view active products"
  on public.products for select
  using (active = true);

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Anyone can view product images" on storage.objects;
create policy "Anyone can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');
