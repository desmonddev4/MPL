import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";
import ProductDetailActions from "@/components/ProductDetailActions";
import { formatPrice } from "@/lib/content";
import { getStoreProducts } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const products = await getStoreProducts();
  const product = products.find((entry) => entry.id === slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.title,
    description: product.details,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const products = await getStoreProducts();
  const product = products.find((entry) => entry.id === slug);
  if (!product) notFound();

  return (
    <section className="relative isolate min-h-screen overflow-hidden pb-12 pt-28 sm:pt-32">
      <div aria-hidden className="drift absolute -left-36 top-36 -z-10 h-96 w-96 rounded-full bg-brand-signal/15 blur-3xl" />
      <div className="container-x">
        <Link href="/shop" className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-white">
          <ArrowLeft size={16} /> Back to shop
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div className={`product-media relative aspect-[4/3] w-full self-start rounded-[2rem] border border-white bg-white p-3 shadow-xl shadow-brand/10 ${product.photo ? "bg-brand-deep" : ""}`}>
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              unoptimized={product.image.startsWith("http")}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`rounded-[1.5rem] ${product.originalBackground || product.photo ? "object-cover" : "object-contain p-8"}`}
            />
            <span className="absolute left-6 top-6 z-20 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-brand shadow-sm">{product.category}</span>
          </div>

          <div className="glass rounded-[2rem] p-5 sm:p-7 lg:p-8">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-signal">Product details</p>
            <h1 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight text-brand-deep sm:text-3xl">{product.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-brand-ink/70">{product.details}</p>

            <div className="mt-5 border-y border-brand/10 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-ink/50">{product.priceConfirmed ? "Current price" : "Indicative price"}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-brand-deep">{formatPrice(product.priceGhs)}</p>
              <p className="mt-1 text-xs text-brand-ink/55">
                {product.priceConfirmed ? "Current price is available for online payment." : "This is a sample price. Payment is unavailable until our team confirms current pricing."}
              </p>
            </div>

            <h2 className="mt-5 font-display text-base font-semibold text-brand-deep">Before you order</h2>
            <ul className="mt-2 space-y-2 text-xs text-brand-ink/70 sm:text-sm">
              {[
                "Confirm the exact make, model and technical specifications.",
                "Check current stock and final pricing.",
                "Discuss delivery, setup or installation requirements.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <ProductDetailActions product={product} />
          </div>
        </div>
      </div>
    </section>
  );
}
