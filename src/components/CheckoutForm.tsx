"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/content";
import { GHANA_REGIONS, type DeliveryFeeRecord } from "@/lib/delivery-regions";
import { useStoreProducts } from "@/lib/useStoreProducts";

export default function CheckoutForm() {
  const { items, hydrated } = useCart();
  const { products, loading: loadingProducts, error: loadError } = useStoreProducts();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deliveryFees, setDeliveryFees] = useState<DeliveryFeeRecord[]>([]);
  const [loadingDeliveryFees, setLoadingDeliveryFees] = useState(true);
  const [deliveryFeeError, setDeliveryFeeError] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const cartLines = useMemo(() => items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ ...item, product }] : [];
  }), [items, products]);
  const subtotal = cartLines.reduce((sum, item) => sum + item.product.priceGhs * item.quantity, 0);
  const allPricesConfirmed = cartLines.length > 0 && cartLines.every(({ product }) => product.priceConfirmed);
  const selectedDeliveryFee = deliveryFees.find((fee) => fee.region === selectedRegion)?.feeGhs ?? null;
  const deliveryFeeConfigured = selectedDeliveryFee !== null;

  useEffect(() => {
    const controller = new AbortController();
    async function loadDeliveryFees() {
      try {
        const response = await fetch("/api/delivery-fees", { cache: "no-store", signal: controller.signal });
        const result = await response.json() as { fees?: DeliveryFeeRecord[]; error?: string };
        if (!response.ok || !Array.isArray(result.fees)) {
          throw new Error(result.error || "Delivery fees could not be loaded.");
        }
        setDeliveryFees(result.fees);
      } catch (cause) {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setDeliveryFeeError(cause instanceof Error ? cause.message : "Delivery fees could not be loaded.");
      } finally {
        if (!controller.signal.aborted) setLoadingDeliveryFees(false);
      }
    }

    void loadDeliveryFees();
    return () => controller.abort();
  }, []);

  async function submitCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!deliveryFeeConfigured) {
      setError("Select a region with a configured delivery fee before continuing.");
      return;
    }
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const body = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      smsConsent: formData.get("smsConsent") === "on",
      addressLine: formData.get("addressLine"),
      city: formData.get("city"),
      region: formData.get("region"),
      deliveryNotes: formData.get("deliveryNotes"),
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
    };

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok || typeof result.checkoutUrl !== "string") {
        throw new Error(result.error || "Checkout could not be started.");
      }
      window.location.assign(result.checkoutUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout could not be started.");
      setSubmitting(false);
    }
  }

  if (!hydrated || loadingProducts || loadingDeliveryFees) {
    return <p className="glass rounded-2xl p-8 text-center text-sm text-brand-ink/65">Loading checkout...</p>;
  }

  if (loadError) {
    return <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-50 p-5 text-sm text-red-800">{loadError}</div>;
  }

  if (items.length === 0 || cartLines.length === 0) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-brand-ink/70">Your cart is empty or some products are no longer available.</p>
        <Link href="/shop" className="btn-primary mt-5">Return to shop</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
      <form onSubmit={submitCheckout} className="glass rounded-3xl p-5 sm:p-7">
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"><ArrowLeft size={15} /> Back to cart</Link>
        <h2 className="mt-5 font-display text-xl font-semibold text-brand-deep">Delivery and contact details</h2>
        <p className="mt-1 text-sm text-brand-ink/60">We use these details to deliver your order and contact you about it.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Full name
            <input name="name" autoComplete="name" maxLength={120} required className="mt-1.5 w-full rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50" />
          </label>
          <label className="text-sm font-semibold text-brand-deep">Phone number
            <input name="phone" type="tel" autoComplete="tel" placeholder="+233 24 123 4567" maxLength={40} required className="mt-1.5 w-full rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50" />
          </label>
          <label className="text-sm font-semibold text-brand-deep">Email
            <input name="email" type="email" autoComplete="email" maxLength={254} required className="mt-1.5 w-full rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50" />
          </label>
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Street address / delivery location
            <input name="addressLine" autoComplete="street-address" maxLength={240} required className="mt-1.5 w-full rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50" />
          </label>
          <label className="text-sm font-semibold text-brand-deep">City or town
            <input name="city" autoComplete="address-level2" maxLength={100} required className="mt-1.5 w-full rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50" />
          </label>
          <label className="text-sm font-semibold text-brand-deep">Region
            <select
              name="region"
              autoComplete="address-level1"
              required
              value={selectedRegion}
              onChange={(event) => setSelectedRegion(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50"
            >
              <option value="" disabled>Select region</option>
              {GHANA_REGIONS.map((region) => {
                const fee = deliveryFees.find((item) => item.region === region)?.feeGhs ?? null;
                return (
                  <option key={region} value={region} disabled={fee === null}>
                    {fee === null ? `${region} — delivery unavailable` : `${region} — ${formatPrice(fee)}`}
                  </option>
                );
              })}
            </select>
          </label>
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Delivery instructions <span className="font-normal text-brand-ink/50">(optional)</span>
            <textarea name="deliveryNotes" rows={3} maxLength={500} placeholder="Landmark, preferred time, or other helpful details" className="mt-1.5 w-full resize-y rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50" />
          </label>
          <label className="flex items-start gap-2 text-sm leading-relaxed text-brand-ink/70 sm:col-span-2">
            <input name="smsConsent" type="checkbox" className="mt-1" />
            <span>Optional: I agree to receive SMS updates about this order, including delivery details.</span>
          </label>
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {deliveryFeeError && <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">{deliveryFeeError}</p>}
        {deliveryFees.length > 0 && deliveryFees.every((fee) => fee.feeGhs === null) && (
          <p role="alert" className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-900">
            Delivery rates are not set yet. Please contact us while we prepare delivery for your region.
          </p>
        )}
        {!allPricesConfirmed && <p role="alert" className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-900">Payment is disabled until the owner confirms the prices of every product in your cart.</p>}

        <button type="submit" disabled={submitting || !allPricesConfirmed || !deliveryFeeConfigured} className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">
          {submitting ? <><LoaderCircle size={16} className="animate-spin" /> Connecting to secure checkout...</> : <>Continue to payment <ArrowRight size={16} /></>}
        </button>
        <p className="mt-3 flex items-center justify-center gap-2 text-xs text-brand-ink/55"><ShieldCheck size={14} /> Payment details are entered on Paystack&apos;s secure checkout page.</p>
      </form>

      <aside className="glass h-fit rounded-3xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-brand-deep">Order summary</h2>
        <ul className="mt-4 space-y-3">
          {cartLines.map(({ product, quantity }) => (
            <li key={product.id} className="flex justify-between gap-4 text-sm">
              <span className="text-brand-ink/70">{quantity} × {product.title}</span>
              <strong className="shrink-0 text-brand-deep">{formatPrice(product.priceGhs * quantity)}</strong>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-brand/10 pt-4 text-sm">
          <span className="text-brand-ink/65">Subtotal</span>
          <strong className="font-display text-lg text-brand-deep">{formatPrice(subtotal)}</strong>
        </div>
        <div className="mt-3 flex justify-between gap-4 text-sm">
          <span className="text-brand-ink/65">Delivery fee</span>
          <strong className="text-brand-deep">
            {selectedDeliveryFee === null ? "Select a region" : formatPrice(selectedDeliveryFee)}
          </strong>
        </div>
        <div className="mt-4 flex justify-between border-t border-brand/10 pt-4 text-sm">
          <span className="text-brand-ink/65">Total</span>
          <strong className="font-display text-lg text-brand-deep">
            {selectedDeliveryFee === null ? "—" : formatPrice(subtotal + selectedDeliveryFee)}
          </strong>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-brand-ink/55">The regional delivery fee and final total are shown here and included in the amount sent to Paystack.</p>
      </aside>
    </div>
  );
}
