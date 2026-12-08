import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, ArrowUpRight, ShieldCheck,
} from "lucide-react";
import GlassCard from "@/components/GlassCard";
import GlobeHero from "@/components/GlobeHero";
import { site } from "@/lib/site";
import { projects, services } from "@/lib/content";
import { getLatestStoreProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[92svh] items-center overflow-hidden pb-6 pt-24 lg:pt-32">
        <div aria-hidden className="drift absolute -left-40 top-20 -z-10 h-[34rem] w-[34rem] rounded-full bg-brand-signal/25 blur-3xl" />
        <div aria-hidden className="drift absolute -right-32 top-60 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand/20 blur-3xl" style={{ animationDelay: "-7s" }} />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[.35] [background-image:radial-gradient(#0A149B22_1px,transparent_1px)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

        <div className="container-x grid w-full items-center gap-4 lg:grid-cols-[1fr_1.05fr] lg:gap-8">
          <div>
            <div className="hero-in glass inline-flex items-center gap-2 rounded-full py-1 pl-1.5 pr-3.5 text-xs text-brand sm:text-sm">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-brand text-white"><ShieldCheck size={12} /></span>
              Serving Ghanaian businesses since {site.founded}
            </div>
            <h1 className="hero-in mt-3 font-display text-[1.875rem] font-medium leading-[1.12] tracking-[-0.04em] text-brand-deep sm:text-4xl xl:text-[2.75rem]" style={{ animationDelay: ".12s" }}>
              Dependable ICT, telecommunications and security infrastructure.
            </h1>
            <p className="hero-in mt-3 max-w-lg text-sm leading-relaxed text-brand-ink/70 sm:text-base" style={{ animationDelay: ".24s" }}>
              Since 1996, we have designed, supplied, installed and supported networks, PABX systems, CCTV and access control for businesses and institutions.
            </p>
            <div className="hero-in mt-5 flex flex-wrap gap-3" style={{ animationDelay: ".36s" }}>
              <Link href="/quote" className="btn-primary">Request a Quote <ArrowRight size={16} /></Link>
              <Link href="/shop" className="btn-glass">Shop products</Link>
            </div>
            <dl className="hero-in mt-6 hidden max-w-md grid-cols-3 gap-3 sm:grid" style={{ animationDelay: ".48s" }}>
              {[["30 yrs", "in business"], ["4", "engineers"], ["12", "technicians"]].map(([n, l]) => (
                <div key={l} className="glass rounded-2xl px-3.5 py-2.5">
                  <dt className="font-display text-xl font-semibold text-brand">{n}</dt>
                  <dd className="text-xs text-brand-ink/60">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative h-[34svh] min-h-[250px] lg:h-[min(68svh,600px)]">
            <GlobeHero />
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section !py-12 sm:!py-16">
        <div className="container-x">
          <div data-scroll-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">What we do</h2>
              <p className="mt-3 text-base text-brand-ink/70">From the first consultation to the last cable, one team handles design, supply, installation and support.</p>
            </div>
            <Link href="/services" className="btn-glass self-start md:self-auto">All services <ArrowUpRight size={16} /></Link>
          </div>

          <div data-scroll-stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ image, imageAlt, title, text }) => (
              <GlassCard key={title} href="/services" reveal className="flex flex-col rounded-[2rem] border border-white bg-white p-4 shadow-xl shadow-brand/10 sm:p-5">
                <div className="product-media relative aspect-[4/3] w-full bg-brand-mist">
                  <Image
                    src={image}
                    alt={imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <h3 className="font-display text-xl font-semibold text-brand-deep">{title}</h3>
                  <p className="mt-3 leading-relaxed text-brand-ink/70">{text}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand">
                    Learn more <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1.5" />
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* FIELD WORK */}
      <section className="section bg-brand-mist/60 !py-12 sm:!py-16">
        <div className="container-x">
          <div data-scroll-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-signal">On-site work</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">Our team in the field</h2>
              <p className="mt-3 text-base text-brand-ink/70">From hands-on equipment inspections to careful network rack maintenance, our technicians help keep your systems running.</p>
            </div>
            <Link href="/services" className="btn-glass self-start md:self-auto">Explore our services <ArrowUpRight size={16} /></Link>
          </div>
          <div data-scroll-stagger className="mt-8 grid gap-5 md:grid-cols-2">
            <article data-scroll-reveal className="glass overflow-hidden rounded-3xl">
              <div className="product-media relative aspect-[4/3] bg-brand-deep">
                <Image
                  src="/media/Technicians Inspecting Utility Equipment.png"
                  alt="Micro Product technicians inspecting equipment at a customer's site"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-brand-deep">On-site equipment inspection</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink/70">Practical technical support, delivered where your team needs it.</p>
              </div>
            </article>
            <article data-scroll-reveal className="glass overflow-hidden rounded-3xl">
              <div className="product-media relative aspect-[4/3] bg-brand-deep">
                <Image
                  src="/media/Network Rack Maintenance Team.png"
                  alt="Technicians maintaining a network rack and testing its equipment"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-brand-deep">Network rack maintenance</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink/70">Careful work on the infrastructure that keeps your organisation connected.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SHOP */}
      <section className="section relative isolate overflow-hidden !py-12 sm:!py-16">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-full bg-gradient-to-b from-brand-mist/0 via-brand-mist to-brand-mist/0" />
        <div className="container-x">
          <div data-scroll-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">Shop technology</h2>
              <p className="mt-3 text-base text-brand-ink/70">Explore computers, networking equipment, office peripherals and security products.</p>
            </div>
            <Link href="/shop" className="btn-primary self-start md:self-auto">Browse the shop <ArrowRight size={16} /></Link>
          </div>
          <Suspense fallback={<HomepageProductGridFallback />}>
            <HomepageProductGrid />
          </Suspense>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="section !py-12 sm:!py-16">
        <div className="container-x">
          <div data-scroll-reveal className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">Work we are proud of</h2>
            <p className="mt-3 text-base text-brand-ink/70">Large, critical installations delivered on site for organisations that cannot afford downtime.</p>
          </div>
          <div data-scroll-stagger className="mt-10 grid gap-5 lg:grid-cols-3">
            {projects.map((p, i) => (
              <GlassCard key={p.client} href="/projects" reveal className={`flex flex-col p-8 ${i === 0 ? "lg:row-span-1" : ""}`}>
                <p className="text-sm font-medium text-brand-signal">{p.client}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-brand-deep">{p.title}</h3>
                <p className="mt-4 flex-1 leading-relaxed text-brand-ink/70">{p.scope}</p>
                <span className="mt-8 inline-flex items-center gap-2 font-semibold text-brand">
                  View project <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
                </span>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* VISION / MISSION / JOY */}
      <section className="section pt-0">
        <div className="container-x">
          <div data-scroll-reveal className="relative isolate overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand to-brand-deep p-8 sm:p-14">
            <div aria-hidden className="drift absolute -right-20 -top-20 -z-10 h-80 w-80 rounded-full bg-brand-signal/60 blur-3xl" />
            <h2 className="max-w-xl font-display text-3xl font-semibold text-white sm:text-4xl">What drives the team</h2>
            <div data-scroll-stagger className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                ["Our vision", "Obtaining the optimum through hard work."],
                ["Our mission", "Removing impossibilities through diligence and teamwork."],
                ["Our joy", "Sharing your passion in service."],
              ].map(([t, d]) => (
                <div key={t} data-scroll-reveal className="glass-dark rounded-3xl p-7 transition-all duration-500 hover:-translate-y-1.5 hover:bg-white/15">
                  <h3 className="font-display text-lg font-semibold text-white">{t}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-white/80">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

async function HomepageProductGrid() {
  const products = await getLatestStoreProducts();

  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <GlassCard key={product.id} href={`/shop/${product.id}`} className="flex flex-col rounded-[2rem] border border-white bg-white p-4 shadow-xl shadow-brand/10 sm:p-5">
          <div className={`product-media relative aspect-square w-full ${product.originalBackground ? "bg-white" : product.photo ? "bg-brand-deep" : "bg-gradient-to-br from-brand-mist via-white to-brand-mist"}`}>
            <span className="absolute left-4 top-4 z-20 rounded-full bg-white/85 px-3 py-1.5 text-xs font-medium text-brand shadow-sm">{product.category}</span>
            <span aria-label="Micro Product" className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[10px] font-bold tracking-tight text-brand shadow-md">MPL</span>
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              unoptimized={product.image.startsWith("http")}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="z-10 object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="mt-5 flex flex-1 items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-brand-deep">{product.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-brand-ink/65">{product.text}</p>
            </div>
            <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand/5 text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-white">
              <ArrowUpRight size={16} />
            </span>
          </div>
        </GlassCard>
      ))}
      {products.length === 0 && (
        <p className="glass rounded-3xl p-8 text-center text-sm text-brand-ink/70 sm:col-span-2 lg:col-span-3">
          Products are being added. Check back soon or browse the shop.
        </p>
      )}
    </div>
  );
}

function HomepageProductGridFallback() {
  return (
    <div role="status" aria-label="Loading featured products" aria-busy="true" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} aria-hidden="true" className="rounded-[2rem] border border-white bg-white p-4 shadow-xl shadow-brand/10 sm:p-5">
          <div className="product-media aspect-square animate-pulse bg-brand-mist" />
          <div className="mt-5 space-y-3">
            <div className="h-5 w-2/3 animate-pulse rounded bg-brand-mist" />
            <div className="h-4 w-full animate-pulse rounded bg-brand-mist" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-brand-mist" />
          </div>
        </div>
      ))}
    </div>
  );
}
