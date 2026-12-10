"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle, RefreshCw } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";
import { formatPrice } from "@/lib/content";

type OrderStatus = {
  reference: string;
  status: string;
  paymentStatus: string;
  total: number;
  confirmationSmsStatus: "not_ready" | "not_requested" | "pending" | "sent" | "failed";
};

export default function CheckoutReturn({
  reference,
  cancelled,
  directPurchase,
}: {
  reference: string;
  cancelled: boolean;
  directPurchase: boolean;
}) {
  const { clearCart } = useCart();
  const { showToast } = useToast();
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const checkStatus = useCallback(async () => {
    if (!reference || cancelled) return;
    setChecking(true);
    try {
      const response = await fetch(`/api/orders/status?reference=${encodeURIComponent(reference)}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Order status could not be checked.");
      setOrder(result as OrderStatus);
      setMessage("");
      setAttempts((current) => current + 1);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Order status could not be checked.");
      setAttempts((current) => current + 1);
    } finally {
      setChecking(false);
    }
  }, [cancelled, reference]);

  useEffect(() => {
    if (!reference || cancelled || order?.paymentStatus === "paid" || order?.paymentStatus === "failed" || attempts >= 36) return;
    const timer = window.setTimeout(() => { void checkStatus(); }, attempts === 0 ? 0 : 10_000);
    return () => window.clearTimeout(timer);
  }, [attempts, cancelled, checkStatus, order?.paymentStatus, reference]);

  useEffect(() => {
    if (order?.paymentStatus === "paid" && !directPurchase) clearCart();
  }, [clearCart, directPurchase, order?.paymentStatus]);

  useEffect(() => {
    if (order?.paymentStatus === "paid") {
      showToast({ title: "Order confirmed", description: `Payment for order ${order.reference} was received.`, variant: "success" });
    }
  }, [order?.paymentStatus, order?.reference, showToast]);

  const paid = order?.paymentStatus === "paid";
  const failed = order?.paymentStatus === "failed";
  const awaiting = !cancelled && !paid && !failed && attempts < 36;

  return (
    <section className="section pt-28 sm:pt-32">
      <div className="container-x">
        <div className="glass mx-auto max-w-2xl rounded-3xl p-6 text-center sm:p-10">
          {paid ? (
            <>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 size={28} /></span>
              <h1 className="mt-5 font-display text-2xl font-semibold text-brand-deep">Order confirmed</h1>
              <p className="mt-2 text-sm text-brand-ink/65">Your payment is confirmed and the order is with our team. We will contact you about delivery.</p>
              <div className="mt-5 rounded-xl bg-white/70 p-4 text-sm">
                <p><span className="text-brand-ink/55">Order ID:</span> <strong>{order.reference}</strong></p>
                <p className="mt-1"><span className="text-brand-ink/55">Paid:</span> <strong>{formatPrice(order.total)}</strong></p>
              </div>
              <p role="status" className={`mt-4 rounded-xl p-3 text-left text-sm ${
                order.confirmationSmsStatus === "sent"
                  ? "bg-emerald-50 text-emerald-800"
                  : order.confirmationSmsStatus === "failed"
                    ? "bg-amber-50 text-amber-900"
                    : "bg-brand-mist text-brand-ink/70"
              }`}>
                {order.confirmationSmsStatus === "sent"
                  ? "SMS confirmation sent. We will send another update when your order is delivered."
                  : order.confirmationSmsStatus === "failed"
                    ? "Your order is confirmed, but we could not send the SMS confirmation. Please check that your phone number is correct or contact our team."
                    : order.confirmationSmsStatus === "not_requested"
                      ? "Your order is confirmed. SMS updates were not requested at checkout."
                      : "Your order is confirmed. SMS confirmation is being prepared."}
              </p>
              <Link href="/shop" className="btn-primary mt-6">Continue shopping</Link>
            </>
          ) : cancelled ? (
            <>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-800"><CircleAlert size={27} /></span>
              <h1 className="mt-5 font-display text-2xl font-semibold text-brand-deep">Payment was cancelled</h1>
              <p className="mt-2 text-sm text-brand-ink/65">
                {directPurchase
                  ? "No payment has been confirmed. You can return to the shop and try again."
                  : "No payment has been confirmed. You can return to your cart and try again."}
              </p>
              <Link href={directPurchase ? "/shop" : "/cart"} className="btn-primary mt-6">{directPurchase ? "Return to shop" : "Return to cart"}</Link>
            </>
          ) : failed ? (
            <>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-700"><CircleAlert size={27} /></span>
              <h1 className="mt-5 font-display text-2xl font-semibold text-brand-deep">Payment was not completed</h1>
              <p className="mt-2 text-sm text-brand-ink/65">
                {directPurchase
                  ? "Your order was not marked as paid. Please return to the shop to try again."
                  : "Your order was not marked as paid. Please return to the cart to try another payment."}
              </p>
              <p className="mt-3 text-xs text-brand-ink/50">Order ID: {reference}</p>
              <Link href={directPurchase ? "/shop" : "/cart"} className="btn-primary mt-6">{directPurchase ? "Return to shop" : "Return to cart"}</Link>
            </>
          ) : (
            <>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand/10 text-brand">
                {checking || awaiting ? <LoaderCircle size={27} className="animate-spin" /> : <CircleAlert size={27} />}
              </span>
              <h1 className="mt-5 font-display text-2xl font-semibold text-brand-deep">Checking your payment</h1>
              <p className="mt-2 text-sm text-brand-ink/65">
                {message || (awaiting ? "Paystack is confirming your payment. This page will update automatically." : "Your payment is still being confirmed. Check again in a moment.")}
              </p>
              <p className="mt-3 text-xs text-brand-ink/50">Order ID: {reference || "not provided"}</p>
              <button type="button" onClick={() => void checkStatus()} disabled={checking || !reference} className="btn-glass mt-6 disabled:opacity-50">
                <RefreshCw size={15} /> Check status
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
