import type { Metadata } from "next";
import AdminNav from "@/components/AdminNav";
import AdminDeliveryFees from "@/components/AdminDeliveryFees";
import { buildDeliveryFeeSchedule } from "@/lib/delivery-regions";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Delivery fees" };

export default async function AdminDeliveryFeesPage() {
  const user = await requireAdmin();
  let fees = buildDeliveryFeeSchedule([]);
  let loadError: string | null = null;

  if (!user.preview) {
    if (!isSupabaseConfigured()) {
      loadError = "Delivery fee settings are not configured on the server. Check the Supabase service-role settings.";
    } else {
      try {
        const { data, error } = await getSupabaseAdmin()
          .from("delivery_fees")
          .select("region, fee_ghs");
        if (error) {
          console.error("Could not load admin delivery fees.", error);
          loadError = error.code === "PGRST205"
            ? "Supabase cannot find the delivery_fees table. Apply supabase/migrations/20261207112000_region_delivery_fees.sql in the Supabase SQL Editor, then reload."
            : "Delivery fee settings could not be loaded. Check Supabase connectivity and service-role permissions, then reload.";
        } else {
          fees = buildDeliveryFeeSchedule(data ?? []);
        }
      } catch (cause) {
        console.error("Could not initialize admin delivery fees.", cause);
        loadError = "Delivery fee settings could not be loaded. Check Supabase connectivity and service-role permissions, then reload.";
      }
    }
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
          <AdminDeliveryFees initialFees={fees} readOnly={user.preview} loadError={loadError} />
        </div>
      </section>
    </>
  );
}
