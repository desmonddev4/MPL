"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { services } from "@/lib/content";

type Service = (typeof services)[number];

export default function ServiceDetailsDialog({
  service,
  onClose,
}: {
  service: Service | null;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!service) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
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
  }, [onClose, service]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-brand-deep/65 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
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
            src={service.image}
            alt={service.imageAlt}
            fill
            sizes="(max-width: 672px) 100vw, 672px"
            className="object-cover"
          />
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close service details"
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-brand-deep shadow-lg transition hover:bg-white"
        >
          <X size={20} />
        </button>
        <div className="p-6 sm:p-8">
          <h2 id="service-dialog-title" className="font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
            {service.title}
          </h2>
          <p id="service-dialog-description" className="mt-4 text-justify leading-relaxed text-brand-ink/75">
            {service.text}
          </p>
          <Link href="/quote" className="btn-primary mt-6">
            Request a quote <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
