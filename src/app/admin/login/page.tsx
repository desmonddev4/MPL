import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import AdminLoginForm from "@/components/AdminLoginForm";
import { getAdminUser } from "@/lib/supabase/server";
import { isAdminPreviewEnabled, isAdminPreviewSession } from "@/lib/admin-preview";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Owner sign in" };

export default async function AdminLoginPage() {
  if (await getAdminUser() || await isAdminPreviewSession()) redirect("/admin");
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    process.env.ADMIN_EMAIL,
  );
  return (
    <section className={styles.page}>
      <span className={`${styles.orb} ${styles.orbOne}`} aria-hidden="true" />
      <span className={`${styles.orb} ${styles.orbTwo}`} aria-hidden="true" />
      <span className={`${styles.orb} ${styles.orbThree}`} aria-hidden="true" />

      <div className={styles.container}>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={16} /> Back to main site
        </Link>
        <div className={styles.formWrap}>
          <AdminLoginForm configured={configured} previewAvailable={isAdminPreviewEnabled()} />
        </div>
      </div>
    </section>
  );
}