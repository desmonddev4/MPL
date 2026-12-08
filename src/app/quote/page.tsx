import type { Metadata } from "next";
import { PageHero } from "@/components/PagePrimitives";
import QuoteForm from "@/components/QuoteForm";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request a Quote",
  description: "Share your project requirements with Micro Product (Gh) Limited and request a quotation.",
};

export default function QuotePage() {
  return (
    <>
      <PageHero
        eyebrow="Request a quote"
        title="Tell us what you are planning."
        description="Share a few details about your project or product enquiry. Our team can follow up to understand the requirements."
      />
      <section className="section pt-0">
        <div className="container-x grid gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-start">
          <QuoteForm />
          <aside data-scroll-reveal className="glass-dark rounded-[2rem] bg-gradient-to-br from-brand to-brand-deep p-7 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/60">Prefer to talk?</p>
            <h2 className="mt-3 font-display text-2xl font-semibold">Our team is here to help.</h2>
            <p className="mt-3 leading-relaxed text-white/75">Call us or send a WhatsApp message if you would rather discuss your requirements directly.</p>
            <div className="mt-6 space-y-3">
              {site.phones.map((phone) => <a key={phone.href} href={phone.href} className="block font-medium hover:underline">{phone.label}</a>)}
              <a href={site.whatsapp} className="inline-flex rounded-full border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10">WhatsApp {site.whatsappNumber}</a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
