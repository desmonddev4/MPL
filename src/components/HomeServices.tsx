"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import ServiceDetailsDialog from "@/components/ServiceDetailsDialog";
import { services } from "@/lib/content";

type Service = (typeof services)[number];

export default function HomeServices() {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const closeDialog = useCallback(() => setSelectedService(null), []);
  const itSupportService = services.find((service) => service.title === "IT Support Services");
  const displayedServices = services.filter((service) => service !== itSupportService);

  return (
    <>
      <section className="section !py-12 sm:!py-16">
        <div className="container-x">
          <div data-scroll-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-brand-deep sm:text-4xl">Our Solutions</h2>
              <p className="mt-3 text-base text-brand-ink/70">Delivering Innovative IT, Telecommunication, Networking and Security solutions for Businesses and Institutions.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {itSupportService && (
                <button
                  type="button"
                  onClick={() => setSelectedService(itSupportService)}
                  aria-haspopup="dialog"
                  className="btn-primary self-start md:self-auto"
                >
                  IT Support Services <ArrowRight size={16} />
                </button>
              )}
              <Link href="/services" className="btn-glass self-start md:self-auto">All services <ArrowUpRight size={16} /></Link>
            </div>
          </div>

          <div data-scroll-stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayedServices.map((service) => (
              <GlassCard key={service.title} reveal className="flex flex-col rounded-[2rem] border border-white bg-white p-4 shadow-xl shadow-brand/10 sm:p-5">
                <div className="product-media relative aspect-[4/3] w-full bg-brand-mist">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <h3 className="font-display text-xl font-semibold text-brand-deep">{service.title}</h3>
                  <button
                    type="button"
                    onClick={() => setSelectedService(service)}
                    aria-haspopup="dialog"
                    className="mt-6 inline-flex items-center gap-2 self-start text-sm font-semibold text-brand"
                  >
                    Learn more <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1.5" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      <ServiceDetailsDialog service={selectedService} onClose={closeDialog} />
    </>
  );
}
