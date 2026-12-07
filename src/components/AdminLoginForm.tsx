"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import styles from "./AdminLoginForm.module.css";

export default function AdminLoginForm({ configured, previewAvailable }: { configured: boolean; previewAvailable: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.get("email"), password: formData.get("password") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sign-in failed.");
      router.replace("/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in failed.");
      setSubmitting(false);
    }
  }

  async function previewSignIn() {
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/preview-login", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Preview sign-in failed.");
      router.replace("/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Preview sign-in failed.");
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.card}>
      <header className={styles.header}>
        <span className={styles.logoFrame}>
          <Image
            src="/logo.jpeg"
            alt="Micro Product (GH) Limited"
            width={210}
            height={70}
            priority
            className={styles.logo}
          />
        </span>
        <span className={styles.accessLabel}><ShieldCheck size={14} /> Owner portal</span>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.copy}>Sign in to manage your products, orders, and deliveries.</p>
      </header>

      <form onSubmit={submit} className={styles.form}>
        <div className={styles.fieldGroup}>
          <label htmlFor="admin-email" className={styles.label}>Email address</label>
          <span className={styles.inputWrap}>
            <Mail size={18} aria-hidden="true" className={styles.inputIcon} />
            <input id="admin-email" name="email" type="email" autoComplete="username" placeholder="owner@example.com" required disabled={!configured} className={styles.input} />
          </span>
        </div>
        <div className={styles.fieldGroup}>
          <label htmlFor="admin-password" className={styles.label}>Password</label>
          <span className={styles.inputWrap}>
            <LockKeyhole size={18} aria-hidden="true" className={styles.inputIcon} />
            <input id="admin-password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required disabled={!configured} className={styles.input} />
          </span>
        </div>
        {!configured && (
          <p role="status" className={styles.setupNote}>
            Live sign-in needs Supabase settings and an authorized owner account.
          </p>
        )}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <button type="submit" disabled={!configured || submitting} className={styles.submit}>
          {submitting
            ? <><LoaderCircle size={17} className={styles.spinner} /> Signing in...</>
            : <>Sign in securely <ArrowRight size={17} /></>}
        </button>
        {previewAvailable && (
          <button type="button" onClick={() => void previewSignIn()} disabled={submitting} className={styles.previewButton}>
            {submitting ? "Opening preview..." : "Preview admin dashboard"}
          </button>
        )}
      </form>

      <p className={styles.footer}>
        <LockKeyhole size={14} />
        {previewAvailable ? "Preview uses sample data and is read-only." : "Authorized store owners only"}
      </p>
    </div>
  );
}
