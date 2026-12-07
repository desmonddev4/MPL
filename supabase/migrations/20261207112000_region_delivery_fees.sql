create table if not exists public.delivery_fees (
  region text primary key check (region in (
    'Ahafo', 'Ashanti', 'Bono', 'Bono East', 'Central', 'Eastern', 'Greater Accra', 'North East',
    'Northern', 'Oti', 'Savannah', 'Upper East', 'Upper West', 'Volta', 'Western', 'Western North'
  )),
  fee_ghs numeric(12, 2) check (fee_ghs is null or fee_ghs >= 0),
  updated_at timestamptz not null default now()
);

insert into public.delivery_fees (region, fee_ghs) values
  ('Ahafo', null),
  ('Ashanti', null),
  ('Bono', null),
  ('Bono East', null),
  ('Central', null),
  ('Eastern', null),
  ('Greater Accra', null),
  ('North East', null),
  ('Northern', null),
  ('Oti', null),
  ('Savannah', null),
  ('Upper East', null),
  ('Upper West', null),
  ('Volta', null),
  ('Western', null),
  ('Western North', null)
on conflict (region) do nothing;

drop trigger if exists delivery_fees_set_updated_at on public.delivery_fees;
create trigger delivery_fees_set_updated_at
  before update on public.delivery_fees
  for each row execute function public.set_updated_at();

alter table public.delivery_fees enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.delivery_fees to service_role;
