alter table public.products
  add column if not exists image_urls text[] not null default '{}';

update public.products
set image_urls = array[image_url]
where cardinality(image_urls) = 0
  and image_url <> '';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.products'::regclass
      and conname = 'products_image_urls_max_four'
  ) then
    alter table public.products
      add constraint products_image_urls_max_four
      check (cardinality(image_urls) <= 4);
  end if;
end;
$$;
