import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PagePrimitives";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter your delivery details and pay securely for your Micro Product order.",
};

export default function CheckoutPage() {
  return (
    <>
      <PageHero eyebrow="Secure checkout" title="Where should we deliver?" description="Provide your contact and delivery details, then continue to Paystack to choose a secure payment method." />
      <section className="section pt-0">
        <div className="container-x">
          <Suspense fallback={<p className="glass rounded-2xl p-8 text-center text-sm text-brand-ink/65">Loading checkout...</p>}>
            <CheckoutForm />
          </Suspense>
        </div>
      </section>
    </>
  );
}
