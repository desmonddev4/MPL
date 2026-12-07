import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { nav, site } from "@/lib/site";

const services = ["System Consultancy", "Networking & Cabling", "PABX & Telephone Systems", "UPS & UPS Batteries", "CCTV Security", "Access Control", "IT Support", "Other Items"];
const shop = ["Computer Hardware", "Peripherals & Accessories", "Networking Equipment", "CCTV & Security Products"];

export default function Footer() {
  return (
    <footer className="relative isolate mt-2 overflow-hidden rounded-t-[2rem] bg-gradient-to-b from-brand to-brand-deep text-white sm:rounded-t-[3rem]">
      {/* ambient glow so the glass has something to refract */}
      <div aria-hidden className="drift absolute -left-28 top-0 -z-10 h-80 w-80 rounded-full bg-brand-signal/50 blur-3xl" />
      <div aria-hidden className="drift absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl" style={{ animationDelay: "-6s" }} />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[.18] [background-image:radial-gradient(#ffffff55_1px,transparent_1px)] [background-size:26px_26px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />

      <div className="container-x pb-4 pt-6 sm:pt-8">
        {/* Slim call-to-action */}
        <div className="glass-dark flex flex-col items-start justify-between gap-3 rounded-2xl px-5 py-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold leading-snug sm:text-xl">Planning a network, CCTV or phone system project?</h2>
            <p className="mt-0.5 text-xs text-white/70 sm:text-sm">Tell us what you need and our engineers will reply with a quotation.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/quote" className="btn-light !px-5 !py-2.5">Request a Quote <ArrowUpRight size={15} /></Link>
            <a href={site.whatsapp} className="btn-outline-light !px-5 !py-2.5"><MessageCircle size={15} /> WhatsApp {site.whatsappNumber}</a>
          </div>
        </div>

        {/* Main glass panel */}
        <div className="glass-dark mt-4 rounded-2xl p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-12">
            <div className="col-span-2 lg:col-span-4">
              <span className="inline-block rounded-xl bg-white px-2.5 py-1.5 shadow-lg">
                <Image src="/logo.jpeg" alt="Micro Product (GH) Limited" width={110} height={36} className="h-7 w-auto" />
              </span>
              <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-white/70">
                IT and telecommunications for Ghanaian businesses since {site.founded}. {site.tagline}
              </p>
            </div>

            <FooterCol title="Company" className="lg:col-span-2">
              {nav.map((n) => <FooterLink key={n.href} href={n.href}>{n.label}</FooterLink>)}
            </FooterCol>
            <FooterCol title="Services" className="lg:col-span-3">
              {services.map((s) => <FooterLink key={s} href="/services">{s}</FooterLink>)}
            </FooterCol>
            <FooterCol title="Shop" className="col-span-2 sm:col-span-1 lg:col-span-3">
              {shop.map((s) => <FooterLink key={s} href="/shop">{s}</FooterLink>)}
            </FooterCol>
          </div>

          {/* Contact cards */}
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <ContactItem icon={<MapPin size={15} />} label="Visit us">{site.address.join(", ")}</ContactItem>
            <ContactItem icon={<Phone size={15} />} label="Call us">
              {site.phones.map((p) => <a key={p.href} href={p.href} className="block hover:underline">{p.label}</a>)}
            </ContactItem>
            <ContactItem icon={<Mail size={15} />} label="Email us">
              <a href={`mailto:${site.email}`} className="break-all hover:underline">{site.email}</a>
            </ContactItem>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-3 flex flex-col items-center justify-between gap-2 text-[11px] text-white/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/delivery" className="hover:text-white">Delivery &amp; returns</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white/90">{title}</h3>
      <ul className="mt-2.5 space-y-1">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="inline-block text-[13px] text-white/70 transition-all duration-300 hover:translate-x-1 hover:text-white">{children}</Link>
    </li>
  );
}

function ContactItem({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="group flex min-h-24 items-start gap-3 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.12] hover:shadow-lg hover:shadow-brand-deep/20">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white shadow-inner transition-colors group-hover:bg-white/20">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-white/60">{label}</p>
        <div className="mt-1 text-[13px] font-medium leading-snug text-white">{children}</div>
      </div>
    </div>
  );
}