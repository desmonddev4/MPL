import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import GlassCard from "@/components/GlassCard";

type Product = {
  image: string;
  imageAlt: string;
  category: string;
  title: string;
  text: string;
  /** "cutout" = transparent PNG, "white" = JPG with white background, "photo" = full-bleed photo */
  kind: "cutout" | "white" | "photo";
};

const products: Product[] = [
  { image: "/media/Hp 1030g2 Elitebook.jpg", imageAlt: "HP EliteBook 1030 G2 laptop in an electronics store", kind: "white", category: "Computers", title: "Business laptops", text: "Portable computers for teams and everyday work." },
  { image: "/media/15 Best Desktop Computers in 2025 for All Users & Budgets (1).jpg", imageAlt: "Desktop computer and monitor in a home office", kind: "white", category: "Computers", title: "Desktop computers", text: "Workstations for offices and fixed setups." },
  { image: "/media/cutouts/server-cutout.png", imageAlt: "Business server", kind: "cutout", category: "IT infrastructure", title: "Servers", text: "Server hardware for business environments." },
  { image: "/media/cutouts/printer-cutout.png", imageAlt: "Office printer", kind: "cutout", category: "Office essentials", title: "Printers & accessories", text: "Printers, keyboards, cables and everyday peripherals." },
  { image: "/media/cutouts/networking-equipment-photo.png", imageAlt: "Network switches and cabling", kind: "photo", category: "Networking", title: "Routers & switches", text: "Networking equipment for reliable connectivity." },
  { image: "/media/cutouts/security-camera-cutout.png", imageAlt: "Security camera", kind: "cutout", category: "Security", title: "CCTV cameras & recorders", text: "Surveillance cameras and recording equipment." },
];

const stageBg: Record<Product["kind"], string> = {
  cutout: "bg-gradient-to-br from-brand-mist via-white to-brand-mist",
  white: "bg-white",
  photo: "bg-brand-deep",
};

const imageClass: Record<Product["kind"], string> = {
  cutout: "object-contain p-6 drop-shadow-[0_18px_22px_rgba(10,20,155,.25)] group-hover:-translate-y-2 group-hover:scale-110 group-hover:-rotate-2",
  white: "object-contain p-4 mix-blend-multiply group-hover:scale-110",
  photo: "object-cover group-hover:scale-110",
};

export default function ShopSection() {
  return (
    <section className="section relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-full bg-gradient-to-b from-brand-mist/0 via-brand-mist to-brand-mist/0" />
      <div aria-hidden className="drift absolute -left-24 top-1/3 -z-10 h-80 w-80 rounded-full bg-brand-signal/15 blur-3xl" />

      <div className="container-x">
        <div data-scroll-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl font-semibold tracking-tight text-brand-deep sm:text-5xl">Shop technology</h2>
            <p className="mt-4 text-lg text-brand-ink/70">Explore computers, networking equipment, office peripherals and security products.</p>
          </div>
          <Link href="/shop" className="btn-primary self-start md:self-auto">
            Browse the shop <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map(({ image, imageAlt, kind, category, title, text }) => (
            <GlassCard key={title} href="/shop" reveal className="group flex flex-col p-3">
              {/* Image stage */}
              <div className={`product-media aspect-[4/3] w-full ${stageBg[kind]}`}>
                {/* soft glow behind product */}
                <div aria-hidden className="absolute left-1/2 top-1/2 -z-0 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-signal/20 blur-3xl transition-all duration-700 group-hover:scale-150 group-hover:bg-brand-signal/30" />

                <Image
                  src={image}
                  alt={imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={`z-10 transition-all duration-700 ease-[cubic-bezier(.2,.7,.2,1)] ${imageClass[kind]}`}
                />

                {/* dark fade so the chip stays readable on photos */}
                {kind === "photo" && (
                  <div aria-hidden className="absolute inset-0 z-10 bg-gradient-to-t from-brand-deep/50 via-transparent to-transparent" />
                )}

                {/* category chip */}
                <span className="glass absolute left-3 top-3 z-20 rounded-full px-3 py-1 text-xs font-medium text-brand">
                  {category}
                </span>

                {/* corner arrow that appears on hover */}
                <span className="absolute right-3 top-3 z-20 grid h-9 w-9 translate-y-1 scale-75 place-items-center rounded-full bg-brand text-white opacity-0 shadow-lg shadow-brand/40 transition-all duration-500 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100">
                  <ArrowUpRight size={16} />
                </span>
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                <h3 className="font-display text-xl font-semibold text-brand-deep">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-ink/65">{text}</p>

                <div className="mt-5 flex items-center justify-between border-t border-brand/10 pt-4">
                  <span className="text-sm font-semibold text-brand">Shop now</span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand/5 text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-white">
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}