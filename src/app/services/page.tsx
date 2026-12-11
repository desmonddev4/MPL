import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/PagePrimitives";
import ServicesPageCards from "@/components/ServicesPageCards";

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
        title="One Partner for IT, Connectivity and Security."
        description="From System planning to Installation and Support, we help Organisations build the IT and Communication Systems their work depends on."
      >
        <Link href="/quote" className="btn-primary !px-5 !py-2.5 text-xs sm:text-sm">Discuss a project <ArrowRight size={14} /></Link>
      </PageHero>

      <section className="section pt-0">
        <div className="container-x">
          <SectionHeading compact title="Our services" description="Choose our service or bring us a wider project. We can help plan the right combination for your site." />
          <ServicesPageCards />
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
