import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PagePrimitives";

type InformationSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

export default function InformationPage({
  title,
  description,
  sections,
}: {
  title: string;
  description: string;
  sections: InformationSection[];
}) {
  const policies = [
    { href: "/privacy", label: "Privacy policy" },
    { href: "/terms", label: "Website terms" },
    { href: "/delivery", label: "Delivery & returns" },
  ];

  return (
    <>
      <PageHero eyebrow="Website information" title={title} description={description} />
      <section className="section pt-0">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
          <article data-scroll-stagger className="space-y-4">
            <p className="px-1 text-xs text-brand-ink/50">Last updated: 6 December 2026</p>
            {sections.map((section) => (
              <section key={section.title} data-scroll-reveal className="glass rounded-2xl p-6 sm:p-7">
                <h2 className="font-display text-xl font-semibold text-brand-deep">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-relaxed text-brand-ink/70">{paragraph}</p>
                ))}
                {section.items && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-brand-ink/70">
                    {section.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </article>
          <aside data-scroll-reveal className="glass-dark rounded-2xl bg-gradient-to-br from-brand to-brand-deep p-6 text-white">
            <h2 className="font-display text-xl font-semibold">Need more information?</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">Contact our team and we will help with your question.</p>
            <Link href="/contact" className="btn-light mt-5 !px-4 !py-2.5">Contact us <ArrowRight size={15} /></Link>
            <nav aria-label="Legal pages" className="mt-6 border-t border-white/15 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Related policies</p>
              <ul className="mt-2 space-y-2">
                {policies.map((policy) => (
                  <li key={policy.href}>
                    <Link href={policy.href} className="text-sm text-white/85 underline-offset-4 hover:underline">{policy.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </section>
    </>
  );
}
