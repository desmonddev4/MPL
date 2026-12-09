alter table public.sms_notifications
  drop constraint if exists sms_notifications_notification_type_check;

alter table public.sms_notifications
  add constraint sms_notifications_notification_type_check
  check (notification_type in (
    'owner_order',
    'customer_order_confirmed',
    'customer_out_for_delivery',
    'customer_delivered'
  ));
