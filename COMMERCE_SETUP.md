# Store checkout and owner dashboard setup

The store uses Supabase for its product/order database, owner authentication and product image storage. Paystack hosts online payments. SasuSync SMS sending is supported but remains disabled until configured; sandbox mode is the default. Credentials must remain server-side.

## 1. Configure Supabase

1. Create a Supabase project and open its SQL Editor.
2. Run [`supabase/migrations/20261205083300_commerce.sql`](./supabase/migrations/20261205083300_commerce.sql), [`supabase/migrations/20261206150000_customer_order_confirmation_sms.sql`](./supabase/migrations/20261206150000_customer_order_confirmation_sms.sql), [`supabase/migrations/20261207073800_service_role_table_grants.sql`](./supabase/migrations/20261207073800_service_role_table_grants.sql), [`supabase/migrations/20261207112000_region_delivery_fees.sql`](./supabase/migrations/20261207112000_region_delivery_fees.sql), [`supabase/migrations/20261207125000_remove_sample_products.sql`](./supabase/migrations/20261207125000_remove_sample_products.sql), [`supabase/migrations/20261207134000_product_image_gallery.sql`](./supabase/migrations/20261207134000_product_image_gallery.sql), [`supabase/migrations/20261209123000_remove_regional_delivery_fees.sql`](./supabase/migrations/20261209123000_remove_regional_delivery_fees.sql), and [`supabase/migrations/20261209163800_customer_out_for_delivery_sms.sql`](./supabase/migrations/20261209163800_customer_out_for_delivery_sms.sql), in that order. Then run [`supabase/seed.sql`](./supabase/seed.sql).
3. In Supabase Authentication, create the owner's user account. Its email must match `ADMIN_EMAIL`.
4. Copy the project URL, publishable/public key and secret key from the Supabase project settings into `.env.local`. In this app's template, the publishable key goes in `NEXT_PUBLIC_SUPABASE_ANON_KEY` and the secret key goes in `SUPABASE_SERVICE_ROLE_KEY`. Never expose or commit the secret key.

The migrations create products, orders, order items, SMS notification records, product image storage, row-level security policies, payment reconciliation support, and the table permissions required by the server-side service role. The latest migrations remove the regional delivery fee table, add a customer-agreement flag to orders, and allow a separate out-for-delivery SMS notification. **For an existing project, apply `20261209123000_remove_regional_delivery_fees.sql` and `20261209163800_customer_out_for_delivery_sms.sql` in Supabase before deploying this code.** Product payments are collected online; delivery charges are discussed with each customer by phone and must be agreed before dispatch. The cleanup migration removes only the six demo product rows from existing projects; saved order items remain intact. The product catalog starts empty; add the owner's actual listings and upload up to four images per product in **Admin → Products**. The first image is used in listings, and customers can view all images on the product detail page. New products appear on the home page automatically, with up to the six newest active listings shown. Confirm each product's real price before enabling online payment.

## 2. Configure Paystack payments

1. In the Paystack Dashboard, open **Settings → API Keys & Webhooks** and copy the secret key for the environment you intend to use. Put it in `PAYSTACK_SECRET_KEY`; start with a test key (`sk_test_...`) and use a live key (`sk_live_...`) only after testing.
2. Set `NEXT_PUBLIC_SITE_URL` to `https://www.microproductgh.com` with no trailing slash. Paystack returns customers to `/api/payments/paystack/callback`; that route verifies the transaction with Paystack before redirecting to the order result page.
3. Add `https://www.microproductgh.com/api/payments/paystack/webhook` as the webhook URL in the Paystack Dashboard. For local testing, use a publicly reachable HTTPS development URL. The webhook signature is checked using `PAYSTACK_SECRET_KEY`, then the transaction is independently verified before an order is marked paid.
4. The checkout uses Ghanaian cedis (`GHS`); amounts are sent to Paystack in pesewas. Customer email is required by Paystack's transaction initialization API.

Official references: [Initialize a transaction](https://paystack.com/docs/api/transaction/#initialize), [Verify a transaction](https://paystack.com/docs/api/transaction/#verify), and [Webhooks](https://paystack.com/docs/payments/webhooks/).

## 3. SasuSync SMS setup

The server-side adapter supports [SasuSync](https://sms.sasusync.com). In the SasuSync portal, create an API key and register a sender ID. The sender ID must be approved and no longer than 11 characters before live messages can be sent.

Configure these server-only environment variables:

- `SMS_PROVIDER=sasusync`
- `SASUSYNC_API_KEY`: the API key from the SasuSync portal. Never expose it to the browser or commit it.
- `SASUSYNC_SENDER_ID`: your approved sender ID.
- `SASUSYNC_MODE=sandbox`: the default mode. Sandbox accepts requests for testing but does not deliver SMS or charge credits.

Test in sandbox first. To send real messages, set `SASUSYNC_MODE=live` only after the sender ID is approved and the account is ready; live SMS consumes account credits. The integration uses a stable idempotency key for each order notification so retries do not duplicate accepted messages. See the [SasuSync API documentation](https://sms.sasusync.com/docs/api) for account and sender-ID setup.

Do not put API secrets in `NEXT_PUBLIC_*` variables. Do not run live SMS tests without confirming the recipient and message.

Set `ORDER_NOTIFICATION_PHONE` to the owner's Ghanaian number in international format (for example `+233241234567`). This is the SMS recipient and does not select an SMS vendor.

## 4. Environment variables

Copy `.env.local.example` to `.env.local`, then replace every placeholder:

- `NEXT_PUBLIC_SITE_URL`: canonical site origin, with no trailing slash.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase project URL and publishable/public key. The key variable name is retained for compatibility with the current app code.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only Supabase secret key. Never expose it to the browser or commit it.
- `ADMIN_EMAIL`: the sole owner email permitted to use `/admin`.
- `PAYSTACK_SECRET_KEY`: Paystack test or live secret key; never expose it to the browser.
- `SMS_PROVIDER`: set to `sasusync` to enable the SasuSync adapter; the example remains `unconfigured`.
- `SASUSYNC_API_KEY`: SasuSync API key; server-only.
- `SASUSYNC_SENDER_ID`: approved sender ID, up to 11 characters.
- `SASUSYNC_MODE`: `sandbox` (default, no delivery or charge) or `live` (real SMS).
- `ORDER_NOTIFICATION_PHONE`: owner notification destination, in Ghana international format (for example `+233241234567`).
- Delivery fees are stored per region in Supabase and managed in **Admin → Delivery fees**; they are not environment variables.
Restart the Next.js server after changing environment variables.

## 5. Order and notification behavior

- Checkout accepts a customer name, email, Ghanaian phone number, delivery address, region, city and delivery instructions. SMS updates are optional; the customer's choice is recorded, and updates are only sent after an SMS provider is configured.
- The server loads current product prices from Supabase; it never trusts browser-supplied prices. Unconfirmed prices cannot be paid.
- Paystack's hosted page collects payment. The signed `charge.success` webhook, the Paystack return callback and the five-minute status reconciliation verify the transaction reference, GHS currency and amount before fulfillment.
- The SMS flow notifies the owner when a new order is recorded, confirms an order to the customer after Paystack verifies payment, sends the vehicle registration and driver's phone number when an authorized owner marks the order out for delivery, and sends a delivery-completion update when it is marked delivered. Real messages require `SMS_PROVIDER=sasusync`, valid credentials, an approved sender ID, and `SASUSYNC_MODE=live`.
- SMS attempts are recorded per order so duplicate payment callbacks do not create duplicate customer messages. Failed owner and out-for-delivery SMS can be retried from the admin order list. Customer SMS failures are visible in the admin order list.
- For paid orders, admins can select **Processing**, **Out for delivery**, or **Delivered** directly. The customer must agree to the delivery charge before fulfillment; out-for-delivery and delivered statuses also require a vehicle registration and driver phone. Payment status remains verified by Paystack and cannot be manually changed here.
- Product availability can be toggled in the dashboard. Delivery fees are configured per Ghana region; unconfigured regions cannot proceed to payment. Automatic stock reservation/tracking, refunds and multi-user staff roles are not included.

Run the app with `npm run dev`, then sign in at `/admin/login`.

## Local read-only admin preview

When running `npm run dev`, `/admin/login` offers **Preview admin dashboard**. It opens the dashboard with clearly labeled sample products and orders; editing, fulfillment, and SMS actions are disabled. The preview session expires after one hour. Admin API routes continue to require a real Supabase owner session, and preview sign-in is unavailable in production.

## 6. Production deployment checklist

This is a Next.js application; Vercel is a straightforward hosting option. Configure the project to install with `npm ci` and build with `npm run build`. The production build must receive the production environment variables below; `NEXT_PUBLIC_*` values are included at build time.

Before deploying:

Apply any pending Supabase migrations before deploying the matching code. The product image gallery requires [`supabase/migrations/20261207134000_product_image_gallery.sql`](./supabase/migrations/20261207134000_product_image_gallery.sql) to be applied before saving products with multiple images. The out-for-delivery SMS requires [`supabase/migrations/20261209163800_customer_out_for_delivery_sms.sql`](./supabase/migrations/20261209163800_customer_out_for_delivery_sms.sql) before deploying the matching code.

1. Replace the Supabase secret key that was previously present in the environment example. Rotate/regenerate it in Supabase, then update `.env.local` and the hosting provider's server-only environment variables. Never paste secret keys into chat or commit them.
2. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS website origin, without a trailing slash. Do not copy the local `http://localhost:3001` value into production.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_EMAIL` in the hosting provider. Only the URL and publishable key belong in `NEXT_PUBLIC_*`; the service role/secret key must remain server-only.
4. Configure `PAYSTACK_SECRET_KEY` with a live secret key only when ready to accept real payments. The local example uses a test-key placeholder. Keep staging on a test key.
5. Add the production webhook URL `https://www.microproductgh.com/api/payments/paystack/webhook` in the matching Paystack environment. Use the same environment's secret key for initialization, verification, and webhook signature validation.
6. Confirm all products are active and their prices are confirmed in **Admin → Products**, then configure the delivery rate for every region you serve in **Admin → Delivery fees**.
7. Ensure the owner account exists in Supabase Auth and its email matches `ADMIN_EMAIL`. After deployment, sign in at `/admin/login` and confirm dashboard data loads.
8. Run a complete test-key order on a public staging deployment and verify Paystack redirects back, the webhook is accepted, the order becomes paid only after server-side verification, and order tracking shows the correct result. Do not use a live charge as a health check.

SMS remains optional and disabled by default; checkout does not require SMS consent. Customer updates are sent only when the customer opts in. This project has no automatic stock reservation, refund automation, or SMS delivery-report webhook configured.
