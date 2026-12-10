"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const elements = document.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("scroll-revealed");
          currentObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    const viewportHeight = window.innerHeight;
    elements.forEach((element) => {
      const bounds = element.getBoundingClientRect();
      if (bounds.top < viewportHeight && bounds.bottom > 0) {
        element.classList.add("scroll-revealed", "scroll-reveal-instant");
      } else {
        observer.observe(element);
      }
    });

    document.documentElement.classList.add("scroll-reveals-ready");

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("scroll-reveals-ready");
    };
  }, [pathname]);

  return null;
}
