-- Remove only the demo catalog rows; order items retain their saved product details.
delete from public.products
where id in (
  'business-laptop',
  'desktop-computer',
  'business-server',
  'office-printer',
  'network-equipment',
  'cctv-equipment'
);
