import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, KeyRound, Network, Phone, ShieldCheck, Truck, BadgeCheck, Headset } from "lucide-react";
import ShopCatalog from "@/components/ShopCatalog";
import { getStoreProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse networking equipment, telephone systems, CCTV and access control products from Micro Product in Accra.",
};

const categories = [
  { icon: Network, label: "Networking" },
  { icon: Phone, label: "PABX & telephone systems" },
  { icon: ShieldCheck, label: "CCTV & security" },
  { icon: KeyRound, label: "Access control" },
];

const perks = [
  { icon: BadgeCheck, title: "Genuine hardware", text: "Supplied by a company with 30 years in business." },
  { icon: Truck, title: "Delivery in Ghana", text: "Order online and we arrange delivery to you." },
  { icon: Headset, title: "Engineer support", text: "Need it installed? Our team can set it up." },
];

/* Page-scoped styles. Everything is namespaced under .shop-page so nothing leaks. */
const css = `
.shop-page { position: relative; isolation: isolate; overflow: hidden; padding: 7.5rem 0 2.5rem; }
@media (min-width: 640px) { .shop-page { padding-top: 8.25rem; padding-bottom: 3rem; } }

.shop-page .sp-wrap { width: 100%; max-width: 80rem; margin: 0 auto; padding: 0 1.25rem; }
@media (min-width: 640px) { .shop-page .sp-wrap { padding: 0 2rem; } }

/* ambient background */
.shop-page .sp-blob { position: absolute; z-index: -1; border-radius: 9999px; filter: blur(64px); pointer-events: none; animation: sp-drift 14s ease-in-out infinite; }
.shop-page .sp-blob-a { top: 4rem; left: -10rem; width: 30rem; height: 30rem; background: rgba(63,79,232,.22); }
.shop-page .sp-blob-b { top: 26rem; right: -9rem; width: 26rem; height: 26rem; background: rgba(10,20,155,.16); animation-delay: -7s; }
.shop-page .sp-grid {
  position: absolute; inset: 0; z-index: -1; opacity: .35; pointer-events: none;
  background-image: radial-gradient(rgba(10,20,155,.14) 1px, transparent 1px);
  background-size: 28px 28px;
  -webkit-mask-image: linear-gradient(to bottom, #000, transparent 70%);
          mask-image: linear-gradient(to bottom, #000, transparent 70%);
}

/* hero */
.shop-page .sp-hero { display: grid; gap: 1rem; align-items: end; }
@media (min-width: 1024px) { .shop-page .sp-hero { grid-template-columns: 1.4fr 1fr; gap: 1.5rem; } }

.shop-page .sp-eyebrow {
  display: inline-flex; align-items: center; gap: .5rem; padding: .35rem .85rem .35rem .4rem; border-radius: 9999px;
  font-size: .75rem; font-weight: 500; color: #0A149B;
  background: rgba(255,255,255,.6); border: 1px solid rgba(255,255,255,.8);
  -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%);
  box-shadow: 0 8px 24px -12px rgba(10,20,155,.3), inset 0 1px 0 #fff;
}
.shop-page .sp-eyebrow-dot { display: grid; place-items: center; width: 1.4rem; height: 1.4rem; border-radius: 9999px; background: #0A149B; color: #fff; }

.shop-page .sp-title { margin: .6rem 0 0; font-size: 1.8rem; line-height: 1.08; font-weight: 600; letter-spacing: -0.04em; color: #050A5E; }
@media (min-width: 640px) { .shop-page .sp-title { font-size: 2.35rem; } }
.shop-page .sp-title span { background: linear-gradient(135deg, #3F4FE8, #0A149B); -webkit-background-clip: text; background-clip: text; color: transparent; }
.shop-page .sp-lead { margin: .6rem 0 0; max-width: 32rem; font-size: .875rem; line-height: 1.5; color: rgba(11,16,48,.7); }

/* category chips */
.shop-page .sp-chips { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: .75rem; }
.shop-page .sp-chip {
  display: inline-flex; align-items: center; gap: .35rem; padding: .32rem .65rem; border-radius: 9999px;
  font-size: .75rem; font-weight: 500; color: #0A149B;
  background: rgba(255,255,255,.58); border: 1px solid rgba(255,255,255,.8);
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
  box-shadow: 0 6px 20px -10px rgba(10,20,155,.3), inset 0 1px 0 #fff;
  transition: transform .3s ease, background .3s ease, color .3s ease, box-shadow .3s ease;
}
.shop-page .sp-chip:hover { transform: translateY(-2px); background: #0A149B; color: #fff; box-shadow: 0 12px 26px -10px rgba(10,20,155,.6); }

/* side help card */
.shop-page .sp-help {
  position: relative; overflow: hidden; padding: 1rem; border-radius: 1.25rem; color: #fff;
  background: linear-gradient(145deg, #0A149B, #050A5E);
  box-shadow: 0 30px 60px -28px rgba(5,10,94,.75), inset 0 1px 0 rgba(255,255,255,.25);
}
.shop-page .sp-help::before {
  content: ""; position: absolute; right: -4rem; top: -4rem; width: 14rem; height: 14rem; border-radius: 9999px;
  background: rgba(63,79,232,.7); filter: blur(48px); animation: sp-drift 12s ease-in-out infinite;
}
.shop-page .sp-help > * { position: relative; }
.shop-page .sp-help h2 { margin: 0; font-size: 1rem; font-weight: 600; }
.shop-page .sp-help p { margin: .35rem 0 .7rem; font-size: .8125rem; line-height: 1.45; color: rgba(255,255,255,.75); }
.shop-page .sp-help a {
  display: inline-flex; align-items: center; gap: .4rem; padding: .48rem .85rem; border-radius: 9999px;
  font-size: .75rem; font-weight: 600; color: #0A149B; background: #fff; text-decoration: none;
  box-shadow: 0 10px 24px -10px rgba(0,0,0,.5); transition: transform .3s ease;
}
.shop-page .sp-help a:hover { transform: translateY(-2px); }

/* catalog shell */
.shop-page .sp-shell {
  position: relative; z-index: 20; margin-top: 1rem; padding: .55rem; border-radius: 1.35rem;
  background: rgba(255,255,255,.45); border: 1px solid rgba(255,255,255,.75);
  -webkit-backdrop-filter: blur(18px) saturate(160%); backdrop-filter: blur(18px) saturate(160%);
  box-shadow: 0 20px 60px -24px rgba(10,20,155,.25), inset 0 1px 0 rgba(255,255,255,.9);
}
@media (min-width: 640px) { .shop-page .sp-shell { padding: .8rem; border-radius: 1.5rem; } }

/* perks */
.shop-page .sp-perks { display: grid; gap: 1rem; margin-top: 2.5rem; }
@media (min-width: 768px) { .shop-page .sp-perks { grid-template-columns: repeat(3, 1fr); } }
.shop-page .sp-perk {
  display: flex; align-items: flex-start; gap: .9rem; padding: 1.1rem 1.25rem; border-radius: 1.25rem;
  background: rgba(255,255,255,.58); border: 1px solid rgba(255,255,255,.8);
  -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
  box-shadow: 0 10px 34px -16px rgba(10,20,155,.25), inset 0 1px 0 #fff;
  transition: transform .4s ease, box-shadow .4s ease;
}
.shop-page .sp-perk:hover { transform: translateY(-4px); box-shadow: 0 20px 44px -16px rgba(10,20,155,.35), inset 0 1px 0 #fff; }
.shop-page .sp-perk-icon {
  display: grid; place-items: center; flex-shrink: 0; width: 2.6rem; height: 2.6rem; border-radius: .9rem; color: #fff;
  background: linear-gradient(135deg, #3F4FE8, #050A5E); box-shadow: 0 8px 18px -6px rgba(10,20,155,.5);
}
.shop-page .sp-perk h3 { margin: 0; font-size: .95rem; font-weight: 600; color: #050A5E; }
.shop-page .sp-perk p { margin: .2rem 0 0; font-size: .875rem; line-height: 1.5; color: rgba(11,16,48,.65); }

/* entrance animation */
.shop-page .sp-in { opacity: 0; animation: sp-rise .8s cubic-bezier(.2,.7,.2,1) forwards; }
@keyframes sp-rise { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
@keyframes sp-drift { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(28px,-22px) scale(1.08); } }

@media (prefers-reduced-motion: reduce) {
  .shop-page *, .shop-page *::before { animation: none !important; transition-duration: .01ms !important; }
  .shop-page .sp-in { opacity: 1; }
}
`;

export default async function ShopPage() {
  const products = await getStoreProducts();
  return (
    <section className="shop-page">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div aria-hidden className="sp-blob sp-blob-a" />
      <div aria-hidden className="sp-blob sp-blob-b" />
      <div aria-hidden className="sp-grid" />

      <div className="sp-wrap">
        {/* Hero */}
        <header className="sp-hero">
          <div>
            <div className="sp-eyebrow sp-in">
              <span className="sp-eyebrow-dot"><ShieldCheck size={12} /></span>
              Micro Product online shop
            </div>
            <h1 className="sp-title font-display sp-in" style={{ animationDelay: ".1s" }}>
              Business technology, <span>ready to order.</span>
            </h1>
            <p className="sp-lead sp-in" style={{ animationDelay: ".2s" }}>
              Browse networking equipment, telephone systems, CCTV and access control products from our Accra team.
            </p>
            <div className="sp-chips sp-in" style={{ animationDelay: ".3s" }}>
              {categories.map(({ icon: Icon, label }) => (
                <span key={label} className="sp-chip"><Icon size={15} /> {label}</span>
              ))}
            </div>
          </div>

          <aside className="sp-help sp-in" style={{ animationDelay: ".4s" }}>
            <h2 className="font-display">Need help choosing?</h2>
            <p>Tell us what you are setting up and our engineers will recommend the right hardware and quote for it.</p>
            <Link href="/quote">Request a Quote <ArrowUpRight size={15} /></Link>
          </aside>
        </header>

        {/* Catalog */}
        <div className="sp-shell sp-in" style={{ animationDelay: ".5s" }}>
          <ShopCatalog products={products} />
        </div>

        {/* Perks */}
        <div className="sp-perks">
          {perks.map(({ icon: Icon, title, text }) => (
            <div key={title} className="sp-perk">
              <span className="sp-perk-icon"><Icon size={20} /></span>
              <div>
                <h3 className="font-display">{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}