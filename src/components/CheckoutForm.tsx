"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/content";
import { GHANA_REGIONS } from "@/lib/ghana-regions";
import { useStoreProducts } from "@/lib/useStoreProducts";
import CustomSelect from "@/components/CustomSelect";

export default function CheckoutForm() {
  const { items, hydrated } = useCart();
  const { products, loading: loadingProducts, error: loadError } = useStoreProducts();
  const searchParams = useSearchParams();
  const isBuyNow = searchParams.has("buyNow");
  const buyNowProductId = searchParams.get("buyNow");
  const checkoutItems = useMemo(() => {
    if (!isBuyNow) return items;
    if (!buyNowProductId || !/^[a-z0-9-]{1,80}$/.test(buyNowProductId)) return [];
    return [{ productId: buyNowProductId, quantity: 1 }];
  }, [buyNowProductId, isBuyNow, items]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState("");
  const cartLines = useMemo(() => checkoutItems.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ ...item, product }] : [];
  }), [checkoutItems, products]);
  const subtotal = cartLines.reduce((sum, item) => sum + item.product.priceGhs * item.quantity, 0);
  const allPricesConfirmed = cartLines.length > 0 && cartLines.every(({ product }) => product.priceConfirmed);

  async function submitCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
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
      items: checkoutItems.map(({ productId, quantity }) => ({ productId, quantity })),
      directPurchase: isBuyNow,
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

  if (!hydrated || loadingProducts) {
    return <p className="glass rounded-2xl p-8 text-center text-sm text-brand-ink/65">Loading checkout...</p>;
  }

  if (loadError) {
    return <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-50 p-5 text-sm text-red-800">{loadError}</div>;
  }

  if (checkoutItems.length === 0 || cartLines.length === 0) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-brand-ink/70">
          {isBuyNow ? "This product is no longer available." : "Your cart is empty or some products are no longer available."}
        </p>
        <Link href="/shop" className="btn-primary mt-5">Return to shop</Link>
      </div>
    );
  }

  const backHref = isBuyNow ? `/shop/${encodeURIComponent(checkoutItems[0].productId)}` : "/cart";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
      <form onSubmit={submitCheckout} className="glass rounded-3xl p-5 sm:p-7">
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
          <ArrowLeft size={15} /> {isBuyNow ? "Back to product" : "Back to cart"}
        </Link>
        <h2 className="mt-5 font-display text-xl font-semibold text-brand-deep">Delivery and contact details</h2>
        <p className="mt-1 text-sm text-brand-ink/60">We use these details to deliver your order and call you to agree on the delivery charge before dispatch.</p>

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
          <div className="text-sm font-semibold text-brand-deep">Region
            <CustomSelect
              name="region"
              value={selectedRegion}
              required
              placeholder="Select region"
              ariaLabel="Region"
              className="mt-1.5"
              onChange={setSelectedRegion}
              options={GHANA_REGIONS.map((region) => ({ value: region, label: region }))}
            />
          </div>
          <label className="text-sm font-semibold text-brand-deep sm:col-span-2">Delivery instructions <span className="font-normal text-brand-ink/50">(optional)</span>
            <textarea name="deliveryNotes" rows={3} maxLength={500} placeholder="Landmark, preferred time, or other helpful details" className="mt-1.5 w-full resize-y rounded-xl border border-brand/15 bg-white px-3 py-2.5 font-normal outline-none focus:border-brand/50" />
          </label>
          <label className="flex items-start gap-2 text-sm leading-relaxed text-brand-ink/70 sm:col-span-2">
            <input name="smsConsent" type="checkbox" className="mt-1" />
            <span>Optional: I agree to receive SMS updates about this order, including delivery details.</span>
          </label>
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-900">
          We&apos;ll call you to agree on the delivery charge. It is not included in your online payment, and we won&apos;t dispatch until you agree.
        </p>
        {!allPricesConfirmed && <p role="alert" className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-900">Payment is disabled until the owner confirms the prices of every product in your order.</p>}

        <button type="submit" disabled={submitting || !allPricesConfirmed} className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">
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
          <strong className="text-right text-brand-deep">To Be Agreed By Phone</strong>
        </div>
        <div className="mt-4 flex justify-between border-t border-brand/10 pt-4 text-sm">
          <span className="text-brand-ink/65">Paying Now</span>
          <strong className="font-display text-lg text-brand-deep">
            {formatPrice(subtotal)}
          </strong>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-brand-ink/55">This online payment covers the products only. We&apos;ll confirm the delivery charge with you by phone before dispatch.</p>
      </aside>
    </div>
  );
}
