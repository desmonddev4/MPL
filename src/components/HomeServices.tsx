"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { services } from "@/lib/content";

type Service = (typeof services)[number];

export default function HomeServices() {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedService) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedService(null);
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [selectedService]);

  return (
    <>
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
            {services.map((service) => (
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

      {selectedService && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-brand-deep/65 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedService(null);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-dialog-title"
            aria-describedby="service-dialog-description"
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >
            <div className="product-media relative aspect-[16/8] bg-brand-mist">
              <Image
                src={selectedService.image}
                alt={selectedService.imageAlt}
                fill
                sizes="(max-width: 672px) 100vw, 672px"
                className="object-cover"
              />
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setSelectedService(null)}
              aria-label="Close service details"
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-brand-deep shadow-lg transition hover:bg-white"
            >
              <X size={20} />
            </button>
            <div className="p-6 sm:p-8">
              <h2 id="service-dialog-title" className="font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
                {selectedService.title}
              </h2>
              <p id="service-dialog-description" className="mt-4 leading-relaxed text-brand-ink/75">
                {selectedService.text}
              </p>
              <Link href="/quote" className="btn-primary mt-6">
                Request a quote <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
