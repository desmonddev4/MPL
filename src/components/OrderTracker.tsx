"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  PackageCheck,
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";
import { isRecord, normalizeOrderReference, validOrderReference } from "@/lib/order-utils";
import styles from "./OrderTracker.module.css";

type TrackedOrder = {
  reference: string;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
};

const steps = [
  { title: "Order received", description: "We have received your order.", icon: PackageCheck },
  { title: "Payment confirmed", description: "Your payment has been verified.", icon: CheckCircle2 },
  { title: "Being prepared", description: "Your order is being prepared for dispatch.", icon: Clock3 },
  { title: "Out for delivery", description: "Your order is on its way to you.", icon: Truck },
  { title: "Delivered", description: "Your order has been delivered.", icon: Check },
];

function isTrackedOrder(value: unknown): value is TrackedOrder {
  return isRecord(value) &&
    typeof value.reference === "string" &&
    typeof value.status === "string" &&
    typeof value.paymentStatus === "string" &&
    typeof value.total === "number" &&
    typeof value.createdAt === "string";
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS", maximumFractionDigits: 2 }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-GH", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function progressIndex(order: TrackedOrder) {
  if (order.status === "delivered") return 4;
  if (order.status === "out_for_delivery") return 3;
  if (order.status === "processing") return 2;
  if (order.paymentStatus === "paid" || order.status === "paid") return 1;
  return 0;
}

export default function OrderTracker({ initialReference }: { initialReference: string }) {
  const [reference, setReference] = useState(initialReference);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadOrder = useCallback(async (value: string) => {
    const orderReference = normalizeOrderReference(value);
    setReference(orderReference);
    setOrder(null);
    setError("");

    if (!validOrderReference(orderReference)) {
      setError("Enter the 5-letter order ID from your confirmation SMS, or the full reference for an older order.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/orders/status?reference=${encodeURIComponent(orderReference)}`, { cache: "no-store" });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message = isRecord(payload) && typeof payload.error === "string" ? payload.error : "We could not find that order.";
        throw new Error(message);
      }
      if (!isTrackedOrder(payload)) throw new Error("The order tracking service returned an unexpected response.");
      setOrder(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Order status could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialReference) void loadOrder(initialReference);
  }, [initialReference, loadOrder]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadOrder(reference);
  }

  const failedPayment = order?.paymentStatus === "failed" || order?.status === "payment_failed";
  const refunded = order?.paymentStatus === "refunded";
  const currentStep = order ? progressIndex(order) : 0;

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Micro Product · Order updates</p>
            <h1>Track your order<span>.</span></h1>
            <p>Get the latest payment and delivery progress using the order ID in your SMS.</p>
          </div>
          <div className={styles.heroIcon} aria-hidden="true"><PackageCheck size={34} /></div>
        </header>

        <section className={styles.lookupCard} aria-labelledby="lookup-title">
          <div className={styles.lookupHeader}>
            <span className={styles.lookupIcon}><Search size={18} /></span>
            <div>
              <h2 id="lookup-title">Find your order</h2>
              <p>Enter your order ID as it appears in the SMS.</p>
            </div>
          </div>
          <form className={styles.lookupForm} onSubmit={handleSubmit}>
            <label htmlFor="order-reference">Order ID</label>
            <div className={styles.inputRow}>
              <input
                id="order-reference"
                name="reference"
                type="text"
                autoComplete="off"
                placeholder="e.g. ABCDE"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "tracking-error" : "reference-help"}
              />
              <button type="submit" disabled={loading}>
                {loading ? <RefreshCw size={16} className={styles.spinning} /> : <Search size={16} />}
                {loading ? "Checking" : "Track order"}
              </button>
            </div>
            {error ? (
              <p className={styles.error} id="tracking-error" role="alert"><AlertCircle size={15} />{error}</p>
            ) : (
              <p className={styles.helpText} id="reference-help">New orders use a 5-letter ID. Older orders may have a longer reference.</p>
            )}
          </form>
        </section>

        {order ? (
          <section className={styles.resultCard} aria-labelledby="order-status-title" aria-live="polite">
            <div className={styles.resultHeader}>
              <div>
                <p className={styles.resultEyebrow}>Order status</p>
                <h2 id="order-status-title">{order.reference}</h2>
                <p className={styles.placedAt}>Placed {formatDate(order.createdAt)}</p>
              </div>
              <div className={styles.orderTotal}>
                <span>Order total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>

            {failedPayment && (
              <div className={`${styles.statusMessage} ${styles.statusError}`}>
                <AlertCircle size={18} />
                <div><strong>Payment was not confirmed</strong><p>If you were charged, contact our team and share this order ID.</p></div>
              </div>
            )}
            {refunded && (
              <div className={`${styles.statusMessage} ${styles.statusWarning}`}>
                <AlertCircle size={18} />
                <div><strong>Payment refunded</strong><p>Contact our team if you need help with this order.</p></div>
              </div>
            )}
            {!failedPayment && !refunded && (
              <div className={`${styles.statusMessage} ${order.status === "delivered" ? styles.statusSuccess : styles.statusInfo}`}>
                {order.status === "delivered" ? <CheckCircle2 size={18} /> : order.status === "out_for_delivery" ? <Truck size={18} /> : <Clock3 size={18} />}
                <div>
                  <strong>{order.status === "delivered"
                    ? "Order delivered"
                    : order.status === "out_for_delivery"
                      ? "Out for delivery"
                      : order.status === "processing"
                        ? "Being prepared"
                        : order.paymentStatus === "paid"
                          ? "Payment confirmed"
                          : "Awaiting payment confirmation"}</strong>
                  <p>{order.status === "delivered"
                    ? "Your order is complete. Thank you for shopping with us."
                    : order.status === "out_for_delivery"
                      ? "Your order is on its way to you."
                      : order.status === "processing"
                        ? "Your order is being prepared for dispatch."
                        : order.paymentStatus === "paid"
                          ? "Your order is waiting to move into fulfillment."
                          : "We will update your order here as soon as payment is verified."}</p>
                </div>
              </div>
            )}

            <div className={styles.timeline}>
              {steps.map(({ title, description, icon: Icon }, index) => {
                const complete = !failedPayment && !refunded && currentStep > index;
                const active = !failedPayment && !refunded && currentStep === index;
                return (
                  <div key={title} className={`${styles.timelineStep} ${complete ? styles.complete : ""} ${active ? styles.active : ""}`}>
                    <span className={styles.stepMarker}>
                      {complete ? <Check size={15} /> : <Icon size={15} />}
                    </span>
                    <div className={styles.stepCopy}>
                      <strong>{title}</strong>
                      <p>{description}</p>
                    </div>
                    {active && <span className={styles.currentLabel}>Current</span>}
                  </div>
                );
              })}
            </div>

            <div className={styles.resultFooter}>
              <span>Need help with this order?</span>
              <Link href="/contact">Contact our team <ArrowRight size={14} /></Link>
            </div>
          </section>
        ) : !loading && !error ? (
          <div className={styles.emptyState}>
            <span><PackageCheck size={21} /></span>
            <strong>Your order progress will appear here</strong>
            <p>Use the ID from your order confirmation SMS to get started.</p>
          </div>
        ) : null}
      </div>
    </main>
  );
}
