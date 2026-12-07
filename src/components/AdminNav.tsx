"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, ClipboardList, LayoutDashboard, LoaderCircle, LogOut, MapPin } from "lucide-react";
import styles from "./AdminNav.module.css";

export default function AdminNav({ email, preview = false }: { email: string; preview?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const links = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Boxes },
    { href: "/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/admin/delivery-fees", label: "Delivery fees", icon: MapPin },
  ];
  const activeLabel = links.find(({ href }) => pathname === href)?.label ?? "Overview";
  const accountInitial = preview ? "P" : email.trim().charAt(0).toUpperCase() || "A";

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not end the admin session.");
      }
      router.replace("/admin/login");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not end the admin session.");
      setBusy(false);
    }
  }

  return (
    <>
      <aside className={styles.sidebar}>
        <div className={styles.top}>
          <Link href="/admin" className={styles.brand}>
            <span className={styles.logoFrame}>
              <Image src="/logo.jpeg" alt="MPL" width={86} height={29} priority />
            </span>
            <span className={styles.brandText}>Admin console</span>
          </Link>
        </div>
        <nav aria-label="Admin dashboard" className={styles.nav}>
          <p className={styles.navLabel}>Workspace</p>
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`${styles.link} ${pathname === href ? styles.activeLink : ""}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div
          className={styles.sidebarAccount}
          role="group"
          aria-label={preview ? "Preview session" : `Signed in as ${email}`}
        >
          <span className={styles.sidebarAvatar} aria-hidden="true">{accountInitial}</span>
          <span className={styles.sidebarAccountDetails}>
            <span className={styles.sidebarAccountName}>{preview ? "Preview session" : "Admin account"}</span>
            <span className={styles.sidebarEmail}>{preview ? "Read-only access" : email}</span>
          </span>
        </div>
      </aside>
      <header className={styles.topbar}>
        <div className={styles.pageContext}>
          <span className={styles.barEyebrow}>Admin workspace</span>
          <span className={styles.currentPage}>{activeLabel}</span>
        </div>
        <div className={styles.actions}>
          {preview && <span className={styles.previewBadge}>Preview · read only</span>}
          <button type="button" onClick={signOut} disabled={busy} className={styles.signOut}>
            {busy ? <LoaderCircle size={16} className={styles.spinner} /> : <LogOut size={16} />}
            <span>Sign out</span>
          </button>
          {error && <p role="alert" className={styles.error}>{error}</p>}
        </div>
      </header>
    </>
  );
}
