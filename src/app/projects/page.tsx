import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Cable, Network, Phone } from "lucide-react";
import { PageHero } from "@/components/PagePrimitives";
import GlassCard from "@/components/GlassCard";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected networking, telecoms and security projects delivered by Micro Product (Gh) Limited.",
};

const icons = [Cable, Network, Phone];

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Selected work"
        title="Infrastructure for work that cannot stop."
        description="A selection of projects across data networking, fibre, voice systems and integrated workplace technology."
      >
        <Link href="/quote" className="btn-primary">Plan a project <ArrowUpRight size={16} /></Link>
      </PageHero>

      <section className="container-x pb-10 pt-2 sm:pb-14">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          <div data-scroll-reveal className="glass flex flex-col justify-center rounded-[2rem] p-7 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-signal">Connected infrastructure</p>
            <h2 className="mt-3 max-w-lg font-display text-2xl font-semibold leading-tight text-brand-deep sm:text-3xl">
              Reliable systems, designed to work together.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-ink/70">
              Explore selected work across networking, fibre, voice and security, built around the needs of each workplace.
            </p>
          </div>
          <figure data-scroll-reveal className="group relative min-h-64 overflow-hidden rounded-[2rem] border border-white/75 bg-brand-deep shadow-xl shadow-brand-deep/10 sm:min-h-[350px]">
            <Image
              src="/media/Infrastructure.jpg"
              alt="Connected digital infrastructure linking buildings, networks and systems"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              priority
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-deep/45 via-transparent to-transparent" />
            <figcaption className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-brand-deep/55 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
              Connected infrastructure
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x">
          <div data-scroll-stagger className="grid gap-6 lg:grid-cols-3">
            {projects.map(({ client, title, scope }, index) => {
              const Icon = icons[index % icons.length];
              return (
                <GlassCard key={client} reveal className="flex min-h-[330px] flex-col rounded-[2rem] p-7 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon size={23} /></span>
                    <span className="rounded-full bg-brand/5 px-3 py-1 text-xs font-medium text-brand">Project 0{index + 1}</span>
                  </div>
                  <p className="mt-7 text-sm font-semibold text-brand-signal">{client}</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-brand-deep">{title}</h2>
                  <p className="mt-4 flex-1 leading-relaxed text-brand-ink/70">{scope}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand">Talk to us about similar work <ArrowUpRight size={16} /></span>
                </GlassCard>
              );
            })}
          </div>
          <p data-scroll-reveal className="mt-8 text-sm text-brand-ink/55">Project information is shared here as a brief overview. Contact us for details about a specific requirement.</p>
        </div>
      </section>
    </>
  );
}
