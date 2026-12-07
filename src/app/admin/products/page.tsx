import type { Metadata } from "next";
import AdminNav from "@/components/AdminNav";
import AdminProductsManager from "@/components/AdminProductsManager";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import { previewProducts } from "@/lib/admin-preview-data";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage products" };

export default async function AdminProductsPage() {
  const user = await requireAdmin();
  let products = previewProducts;
  if (!user.preview) {
    const { data, error } = await getSupabaseAdmin().from("products").select("*").order("title");
    if (error) throw new Error(`Could not load products: ${error.message}`);
    products = data ?? [];
  }
  return (
    <>
      <AdminNav email={user.email ?? ""} preview={user.preview} />
      <section className={styles.page}>
        <div className={styles.container}>
          {user.preview && <p className={styles.description}>Preview mode: sample products are shown; changes are disabled.</p>}
          <header className={styles.header}>
            <p className={styles.eyebrow}>Store management</p>
            <h1 className={styles.title}>Manage products</h1>
            <p className={styles.description}>Edit listings, upload images, set current pricing, and manage availability.</p>
          </header>
          <AdminProductsManager initialProducts={products} readOnly={user.preview} />
        </div>
      </section>
    </>
  );
}
