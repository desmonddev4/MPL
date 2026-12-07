import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/PagePrimitives";
import { services } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description: "Explore PABX and telephone systems, networking and cabling, UPS and batteries, CCTV, access control, IT support and other technology products from Micro Product in Ghana.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="What we do"
        title="One team for connected, secure workplaces."
        description="From system planning to installation and support, we help organisations build the IT and communication systems their work depends on."
      >
        <Link href="/quote" className="btn-primary !px-5 !py-2.5 text-xs sm:text-sm">Discuss a project <ArrowRight size={14} /></Link>
      </PageHero>

      <section className="section pt-0">
        <div className="container-x">
          <SectionHeading compact title="Our services" description="Choose one service or bring us a wider project. We can help plan the right combination for your site." />
          <div data-scroll-stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ image, imageAlt, title, text }, index) => (
              <article key={title} data-scroll-reveal className="card group flex flex-col rounded-[2rem] border border-white bg-white p-4 shadow-xl shadow-brand/10 sm:p-5">
                <div className="product-media relative aspect-[4/3] bg-brand-mist">
                  <Image src={image} alt={imageAlt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-signal">0{index + 1}</p>
                  <h2 className="mt-2 font-display text-xl font-semibold text-brand-deep">{title}</h2>
                  <p className="mt-3 flex-1 leading-relaxed text-brand-ink/70">{text}</p>
                  <Link href="/quote" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand">Ask about this service <ArrowRight size={16} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-brand-mist/60">
        <div className="container-x">
          <SectionHeading
            eyebrow="On-site work"
            title="The team behind reliable systems."
            description="Our technicians work hands-on, from inspecting equipment at your site to maintaining the network infrastructure your team depends on."
          />
          <div data-scroll-stagger className="mt-8 grid gap-5 lg:grid-cols-2">
            <article data-scroll-reveal className="glass overflow-hidden rounded-3xl">
              <div className="product-media relative aspect-[4/3] bg-brand-deep">
                <Image
                  src="/media/Technicians Inspecting Utility Equipment.png"
                  alt="Micro Product technicians inspecting equipment at a customer's site"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-brand-deep">On-site equipment inspection</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink/70">Our technicians inspect equipment on site and work through requirements alongside your team.</p>
              </div>
            </article>
            <article data-scroll-reveal className="glass overflow-hidden rounded-3xl">
              <div className="product-media relative aspect-[4/3] bg-brand-deep">
                <Image
                  src="/media/Network Rack Maintenance Team.png"
                  alt="Technicians maintaining a network rack and testing its equipment"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-brand-deep">Network rack maintenance</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink/70">Hands-on maintenance and testing helps keep rack-mounted network infrastructure dependable.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section bg-brand-mist/60">
        <div className="container-x grid gap-8 lg:grid-cols-2 lg:items-center">
          <SectionHeading eyebrow="From planning to support" title="A clear path from idea to installation" description="We begin by understanding your requirements and site, then help define the equipment, installation plan and support needs for the project." />
          <div data-scroll-reveal className="glass rounded-3xl p-6 sm:p-8">
            <ol className="space-y-5">
              {["Discuss your goals and site requirements", "Plan the system and agree on the scope", "Install, configure and hand over the solution", "Provide ongoing support when you need it"].map((item, index) => (
                <li key={item} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-white">{index + 1}</span>
                  <p className="pt-1 text-brand-ink/80">{item}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
