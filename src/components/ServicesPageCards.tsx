"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import ServiceDetailsDialog from "@/components/ServiceDetailsDialog";
import { services } from "@/lib/content";

type Service = (typeof services)[number];

export default function ServicesPageCards() {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const closeDialog = useCallback(() => setSelectedService(null), []);

  return (
    <>
      <div data-scroll-stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, index) => (
          <article key={service.title} data-scroll-reveal className="card group flex flex-col rounded-[2rem] border border-white bg-white p-4 shadow-xl shadow-brand/10 sm:p-5">
            <div className="product-media relative aspect-[4/3] bg-brand-mist">
              <Image
                src={service.image}
                alt={service.imageAlt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-signal">0{index + 1}</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-brand-deep">{service.title}</h2>
              <p className="mt-3 flex-1 text-justify leading-relaxed text-brand-ink/70">{service.text}</p>
              <button
                type="button"
                onClick={() => setSelectedService(service)}
                aria-haspopup="dialog"
                className="mt-5 inline-flex items-center gap-2 self-start text-sm font-semibold text-brand"
              >
                Learn more <ArrowRight size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
      <ServiceDetailsDialog service={selectedService} onClose={closeDialog} />
    </>
  );
}
