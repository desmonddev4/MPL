import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Users, Wrench } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/PagePrimitives";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about Micro Product (Gh) Limited, providing IT and telecommunications solutions in Ghana since 1996.",
};

const values = [
  { icon: ShieldCheck, title: "Dependable work", text: "Thoughtful planning and careful installation help keep essential systems dependable." },
  { icon: Users, title: "People first", text: "We listen to the people who use each system, then shape the solution around their needs." },
  { icon: Wrench, title: "Support that stays", text: "Our engineers and technicians support projects from planning through installation and service." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Micro Product"
        title="Technology that works for the people behind it."
        description={`Micro Product (Gh) Limited has supported Ghanaian businesses with IT and telecommunications solutions since ${site.founded}.`}
        media={
          <figure data-scroll-reveal className="group relative mx-auto aspect-[4/3] w-full max-w-[420px] overflow-hidden rounded-[2rem] border border-white/75 bg-brand-deep shadow-xl shadow-brand-deep/10 lg:mx-0">
            <Image
              src="/media/Technicians Inspecting Utility Equipment.png"
              alt="Micro Product technicians inspecting equipment at a customer site"
              fill
              sizes="(max-width: 1024px) 100vw, 35vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              priority
            />
            <figcaption className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-brand-deep/60 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
              Our team at work
            </figcaption>
          </figure>
        }
      >
        <Link href="/contact" className="btn-primary">Talk to our team <ArrowRight size={16} /></Link>
      </PageHero>

      <section className="section pt-0">
        <div className="container-x grid gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-stretch">
          <div data-scroll-reveal className="glass rounded-[2rem] p-7 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-signal">Who we are</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">A practical partner for connected businesses.</h2>
            <p className="mt-5 leading-relaxed text-brand-ink/70">
              We design, supply, install and support the systems that help organisations communicate, protect their sites and keep their teams connected. Our work spans networking, telecoms, security and IT infrastructure.
            </p>
            <p className="mt-4 leading-relaxed text-brand-ink/70">
              From an early site discussion to the finishing details of an installation, we focus on clear communication and solutions that fit the way your organisation works.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {[
              ["30 years", "Serving businesses since 1996"],
              ["4 engineers", "Design and technical expertise"],
              ["12 technicians", "Installation and field support"],
            ].map(([value, label]) => (
              <div key={value} data-scroll-reveal className="glass rounded-2xl p-5 sm:p-6">
                <p className="font-display text-2xl font-semibold text-brand">{value}</p>
                <p className="mt-1 text-sm text-brand-ink/65">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x grid items-stretch gap-5 lg:grid-cols-[.8fr_1.2fr]">
          <div data-scroll-reveal className="glass flex flex-col justify-center rounded-[2rem] p-7 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-signal">On site</p>
            <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-brand-deep sm:text-3xl">
              Practical expertise, from installation to ongoing support.
            </h2>
            <p className="mt-4 leading-relaxed text-brand-ink/70">
              Our team works directly with customers to install, maintain and support the systems that keep their workplaces connected.
            </p>
          </div>
          <figure data-scroll-reveal className="group relative min-h-64 overflow-hidden rounded-[2rem] border border-white/75 bg-brand-deep shadow-xl shadow-brand-deep/10 sm:min-h-[350px]">
            <Image
              src="/media/Network Rack Maintenance Team.png"
              alt="Micro Product technicians installing and maintaining network rack equipment"
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <figcaption className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-brand-deep/60 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
              Network installation and maintenance
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section bg-brand-mist/60">
        <div className="container-x">
          <SectionHeading eyebrow="How we work" title="Built around your needs" description="Good technology starts with understanding the site, the people and the work that needs to get done." />
          <div data-scroll-stagger className="mt-9 grid gap-5 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} data-scroll-reveal className="glass rounded-3xl p-6 sm:p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon size={22} /></span>
                <h3 className="mt-5 font-display text-xl font-semibold text-brand-deep">{title}</h3>
                <p className="mt-3 leading-relaxed text-brand-ink/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div data-scroll-reveal className="glass-dark rounded-[2rem] bg-gradient-to-br from-brand to-brand-deep p-8 text-white sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">Have a project in mind?</h2>
              <p className="mt-2 text-white/75">Tell us what you are planning and we will help you identify the next steps.</p>
            </div>
            <Link href="/quote" className="btn-light mt-5 shrink-0 sm:mt-0">Request a quote <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
