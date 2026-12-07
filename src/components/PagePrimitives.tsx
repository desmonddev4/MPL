import { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  media,
  compact = true,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
  media?: ReactNode;
  compact?: boolean;
}) {
  return (
    <section className={`relative isolate overflow-hidden ${compact ? "pb-6 pt-28 sm:pb-8 sm:pt-32" : "pb-12 pt-36 sm:pb-16 sm:pt-40"}`}>
      <div aria-hidden className="drift absolute -left-32 top-28 -z-10 h-80 w-80 rounded-full bg-brand-signal/15 blur-3xl" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[.3] [background-image:radial-gradient(#0A149B22_1px,transparent_1px)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
      <div className={`container-x ${media ? "grid items-center gap-8 lg:grid-cols-[1.2fr_.8fr]" : ""}`}>
        <div>
          <p data-scroll-reveal className="glass inline-flex rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[.16em] text-brand sm:text-sm">{eyebrow}</p>
          <h1 data-scroll-reveal className={`${compact ? "mt-3 text-2xl sm:text-3xl lg:text-4xl" : "mt-5 text-4xl sm:text-5xl lg:text-6xl"} max-w-4xl font-display font-semibold leading-tight tracking-tight text-brand-deep`}>{title}</h1>
          <p data-scroll-reveal className={`${compact ? "mt-3 text-xs sm:text-sm" : "mt-5 text-base sm:text-lg"} max-w-2xl leading-relaxed text-brand-ink/70`}>{description}</p>
          {children && <div data-scroll-reveal className={compact ? "mt-4" : "mt-7"}>{children}</div>}
        </div>
        {media}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, description, compact = true }: { eyebrow?: string; title: string; description?: string; compact?: boolean }) {
  return (
    <div data-scroll-reveal className="max-w-2xl">
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-signal">{eyebrow}</p>}
      <h2 className={`font-display font-semibold tracking-tight text-brand-deep ${compact ? "mt-0 text-xl sm:text-2xl" : "mt-2 text-3xl sm:text-4xl"}`}>{title}</h2>
      {description && <p className={`${compact ? "mt-1 text-xs sm:text-sm" : "mt-3 text-base sm:text-lg"} leading-relaxed text-brand-ink/70`}>{description}</p>}
    </div>
  );
}
