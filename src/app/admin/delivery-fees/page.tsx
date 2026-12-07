import type { Metadata } from "next";
import AdminNav from "@/components/AdminNav";
import AdminDeliveryFees from "@/components/AdminDeliveryFees";
import { buildDeliveryFeeSchedule } from "@/lib/delivery-regions";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Delivery fees" };

export default async function AdminDeliveryFeesPage() {
  const user = await requireAdmin();
  let fees = buildDeliveryFeeSchedule([]);

  if (!user.preview) {
    const { data, error } = await getSupabaseAdmin()
      .from("delivery_fees")
      .select("region, fee_ghs");
    if (error) throw new Error(`Could not load delivery fees: ${error.message}`);
    fees = buildDeliveryFeeSchedule(data ?? []);
  }

  return (
    <>
      <AdminNav email={user.email ?? ""} preview={user.preview} />
      <section className={styles.page}>
        <div className={styles.container}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Store settings</p>
            <h1 className={styles.title}>Delivery fees</h1>
            <p className={styles.description}>Set the GHS delivery charge for each region. Customers see the fee before paying.</p>
          </header>
          <AdminDeliveryFees initialFees={fees} readOnly={user.preview} />
        </div>
      </section>
    </>
  );
}
