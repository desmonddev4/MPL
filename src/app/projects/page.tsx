import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/PagePrimitives";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected networking, telecoms and security projects delivered by Micro Product (Gh) Limited.",
};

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
              src="/media/Modern Office Network Topology Diagram.png"
              alt="Diagram showing an office network with an internet connection, router, switches, computers, servers, phones, scanner and printer"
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
          <article data-scroll-reveal className="glass mx-auto w-full max-w-4xl rounded-[2rem] p-7 sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-brand-deep sm:text-3xl">Projects</h2>
            <p className="mt-4 text-base leading-relaxed text-brand-ink/70 sm:text-lg">
              We make bold to state here that we always leave a hallmark of excellence and professionalism wherever we are privileged to offer our services. We build a relationship with all our clients both individuals and corporate bodies.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
