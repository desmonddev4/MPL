alter table public.orders
  add column if not exists delivery_rate_agreed boolean not null default false;

drop table if exists public.delivery_fees;
