import type { Metadata } from "next";
import AdminNav from "@/components/AdminNav";
import AdminOrdersManager from "@/components/AdminOrdersManager";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import { previewOrders, previewProducts } from "@/lib/admin-preview-data";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage orders" };

type OrderItemRow = {
  id: string;
  product_id: string;
  product_title: string;
  quantity: number;
  line_total_ghs: number;
};

export default async function AdminOrdersPage() {
  const user = await requireAdmin();
  let orders = previewOrders.map((order) => ({
    ...order,
    order_items: order.order_items.map((item) => {
      const product = previewProducts.find((entry) => entry.id === item.product_id);
      return {
        ...item,
        product_image_url: product?.image_url ?? "",
        product_image_alt: product?.image_alt ?? "",
      };
    }),
  }));
  if (!user.preview) {
    const { data, error } = await getSupabaseAdmin().from("orders")
      .select("*, order_items(id, product_id, product_title, quantity, line_total_ghs), sms_notifications(notification_type, status, error_message)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(`Could not load orders: ${error.message}`);
    const loadedOrders = data ?? [];
    const productIds = [...new Set(loadedOrders.flatMap((order) => order.order_items.map((item: OrderItemRow) => item.product_id)))];
    const productImageById = new Map<string, { imageUrl: string; imageAlt: string }>();

    if (productIds.length > 0) {
      const { data: imageRows, error: imageError } = await getSupabaseAdmin()
        .from("products")
        .select("id, image_url, image_alt")
        .in("id", productIds);
      if (imageError) throw new Error(`Could not load order product images: ${imageError.message}`);
      for (const product of imageRows ?? []) {
        productImageById.set(product.id, { imageUrl: product.image_url, imageAlt: product.image_alt });
      }
    }

    orders = loadedOrders.map((order) => ({
      ...order,
      order_items: order.order_items.map((item: OrderItemRow) => {
        const image = productImageById.get(item.product_id);
        return {
          ...item,
          product_image_url: image?.imageUrl ?? "",
          product_image_alt: image?.imageAlt ?? "",
        };
      }),
    }));
  }
  return (
    <>
      <AdminNav email={user.email ?? ""} preview={user.preview} />
      <section className={styles.page}>
        <div className={styles.container}>
          {user.preview && <p className={styles.description}>Preview mode: sample orders are shown; fulfillment actions are disabled.</p>}
          <header className={styles.header}>
            <p className={styles.eyebrow}>Store management</p>
            <h1 className={styles.title}>Orders</h1>
            <p className={styles.description}>Review payments, call customers to agree delivery charges, then record dispatch and delivery details.</p>
          </header>
          <AdminOrdersManager initialOrders={orders} readOnly={user.preview} />
        </div>
      </section>
    </>
  );
}
