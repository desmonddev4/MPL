grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.products,
  public.orders,
  public.order_items,
  public.sms_notifications
to service_role;

alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
