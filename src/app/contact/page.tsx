import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/PagePrimitives";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Micro Product (Gh) Limited in Accra for IT, networking, CCTV and telecommunications enquiries.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title="Let’s talk about what your business needs."
        description="Contact our team about a project, a product enquiry or support for your IT and communications systems."
        media={
          <figure data-scroll-reveal className="relative mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-[2rem] border border-white/75 bg-white shadow-xl shadow-brand-deep/10 lg:mx-0">
            <Image
              src="/media/contact.jpg"
              alt="Customer support representative offering help and communication"
              fill
              sizes="(max-width: 1024px) 100vw, 30vw"
              className="object-cover"
              priority
            />
          </figure>
        }
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/quote" className="btn-primary">Request a quote <ArrowRight size={16} /></Link>
          <a href={site.whatsapp} className="btn-glass"><MessageCircle size={16} /> WhatsApp {site.whatsappNumber}</a>
        </div>
      </PageHero>

      <section className="section pt-0">
        <div className="container-x grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Contact details" title="Reach our team" description="Choose whichever channel works best for you. We are based in Accra, Ghana." />
            <div data-scroll-stagger className="mt-7 space-y-3">
              <div data-scroll-reveal className="glass flex items-start gap-4 rounded-2xl p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><MapPin size={20} /></span>
                <div><p className="text-xs font-semibold uppercase tracking-wider text-brand-ink/50">Visit us</p><p className="mt-1 font-medium text-brand-deep">{site.address.join(", ")}</p></div>
              </div>
              <div data-scroll-reveal className="glass flex items-start gap-4 rounded-2xl p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Phone size={20} /></span>
                <div><p className="text-xs font-semibold uppercase tracking-wider text-brand-ink/50">Call us</p>{site.phones.map((phone) => <a key={phone.href} href={phone.href} className="mt-1 block font-medium text-brand-deep hover:underline">{phone.label}</a>)}</div>
              </div>
              <div data-scroll-reveal className="glass flex items-start gap-4 rounded-2xl p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Mail size={20} /></span>
                <div><p className="text-xs font-semibold uppercase tracking-wider text-brand-ink/50">Email us</p><a href={`mailto:${site.email}`} className="mt-1 block break-all font-medium text-brand-deep hover:underline">{site.email}</a></div>
              </div>
            </div>
          </div>

          <div data-scroll-reveal className="glass min-h-80 rounded-[2rem] p-7 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-signal">Find our office</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">Adabraka, Accra</h2>
            <p className="mt-3 max-w-lg leading-relaxed text-brand-ink/70">Micro Product (Gh) Limited<br />{site.address.join(", ")}<br />Ghana</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.join(", ") + ", Accra, Ghana")}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-7"
            >
              Get directions <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
