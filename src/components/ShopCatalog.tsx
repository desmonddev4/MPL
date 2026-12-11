"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Search, ShoppingCart, SlidersHorizontal, X } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";
import WhatsAppProductLink from "@/components/WhatsAppProductLink";
import { formatPrice, type Product } from "@/lib/content";
import CustomSelect from "@/components/CustomSelect";
import ProductImageWithWatermark from "@/components/ProductImageWithWatermark";
import { PRODUCT_CATEGORIES } from "@/lib/product-categories";

type SortOrder = "featured" | "price-low" | "price-high" | "name";

export default function ShopCatalog({ products }: { products: Product[] }) {
  const { addItem, openCart, storageWarning } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [announcement, setAnnouncement] = useState("");

  const categories = useMemo(() => {
    const labelsByCategory = new Map<string, string>();
    for (const label of PRODUCT_CATEGORIES) {
      labelsByCategory.set(label.toLocaleLowerCase(), label);
    }
    for (const product of products) {
      const label = product.category.trim();
      const key = label.toLocaleLowerCase();
      if (!key) continue;
      if (!labelsByCategory.has(key)) labelsByCategory.set(key, label);
    }
    const orderedCategories = Array.from(labelsByCategory.values()).sort((a, b) => {
      if (a.toLocaleLowerCase() === "others") return 1;
      if (b.toLocaleLowerCase() === "others") return -1;
      return b.length - a.length;
    });
    return ["All categories", ...orderedCategories];
  }, [products]);
  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const result = products.filter((product) => {
      const matchesCategory = category === "All categories" ||
        product.category.trim().toLocaleLowerCase() === category.toLocaleLowerCase();
      const searchableText = `${product.title} ${product.text} ${product.category}`.toLocaleLowerCase();
      return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery));
    });

    if (sortOrder === "price-low") result.sort((a, b) => a.priceGhs - b.priceGhs);
    if (sortOrder === "price-high") result.sort((a, b) => b.priceGhs - a.priceGhs);
    if (sortOrder === "name") result.sort((a, b) => a.title.localeCompare(b.title));
    return result;
  }, [category, products, query, sortOrder]);

  const addProduct = (product: Product) => {
    addItem(product.id);
    setAnnouncement(`${product.title} added to your cart.`);
    showToast({ title: "Added to cart", description: product.title, variant: "success" });
    openCart();
  };

  const buyProduct = (product: Product) => {
    router.push(`/checkout?buyNow=${encodeURIComponent(product.id)}`);
  };

  return (
    <div>
      <div className="glass relative z-10 rounded-2xl p-3 sm:p-4">
        <div className="grid gap-2 md:grid-cols-[1fr_auto]">
          <label className="relative block">
            <span className="sr-only">Search products</span>
            <Search size={17} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-ink/45" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search networking, telephone systems, CCTV..."
              className="h-10 w-full rounded-xl border border-brand/10 bg-white/80 pl-10 pr-10 text-xs text-brand-deep outline-none transition placeholder:text-brand-ink/45 focus:border-brand/40 focus:ring-4 focus:ring-brand/10 sm:text-sm"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-brand-ink/55 hover:bg-brand/5 hover:text-brand">
                <X size={16} />
              </button>
            )}
          </label>
          <div className="relative flex h-10 items-center gap-2 text-xs text-brand-ink/70 sm:text-sm">
            <SlidersHorizontal size={15} aria-hidden className="shrink-0 text-brand" />
            <span className="sr-only">Sort products</span>
            <CustomSelect
              value={sortOrder}
              ariaLabel="Sort products"
              className="min-w-44"
              onChange={(value) => {
                if (value === "featured" || value === "price-low" || value === "price-high" || value === "name") setSortOrder(value);
              }}
              options={[
                { value: "featured", label: "Featured" },
                { value: "price-low", label: "Price: Low To High" },
                { value: "price-high", label: "Price: High To Low" },
                { value: "name", label: "Name: A To Z" },
              ]}
            />
          </div>
        </div>

        <div className="mt-2.5 max-w-sm">
          <CustomSelect
            value={category}
            ariaLabel="Filter products by category"
            className="h-11"
            onChange={setCategory}
            options={categories.map((item) => ({ value: item, label: item }))}
          />
        </div>
      </div>

      {storageWarning && <p role="status" className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-900">{storageWarning}</p>}
      <p className="sr-only" aria-live="polite">{announcement}</p>

      {visibleProducts.length > 0 ? (
        <div data-scroll-stagger className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <article key={product.id} data-scroll-reveal className="card group flex flex-col rounded-3xl border border-white bg-white p-3 shadow-xl shadow-brand/10 sm:p-4">
              <div className={`product-media relative aspect-square w-full rounded-[1.5rem] ${product.originalBackground ? "bg-white" : product.photo ? "bg-brand-deep" : "bg-gradient-to-br from-brand-mist via-white to-brand-mist"}`}>
                <span className="absolute left-3 top-3 z-20 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-brand shadow-sm">{product.category}</span>
                <ProductImageWithWatermark
                  src={product.image}
                  alt={product.imageAlt}
                  fill
                  unoptimized={product.image.startsWith("http")}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="z-10 object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <WhatsAppProductLink product={product} className="absolute right-3 top-3 z-30" />
              </div>
              <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                <h2 className="font-display text-[17px] font-semibold text-brand-deep">{product.title}</h2>
                {product.text && <p className="mt-1 flex-1 text-justify text-xs leading-relaxed text-brand-ink/65">{product.text}</p>}
                <Link href={`/shop/${product.id}`} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">
                  View details <ArrowRight size={13} />
                </Link>
                <div className="mt-3 border-t border-brand/10 pt-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-ink/45">{product.priceConfirmed ? "Current price" : "Indicative price"}</p>
                  <p className="mt-0.5 font-display text-lg font-semibold text-brand-deep">{formatPrice(product.priceGhs)}</p>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button type="button" onClick={() => addProduct(product)} className="btn-primary w-full !gap-1 !px-2 !py-1.5 text-xs whitespace-nowrap sm:text-sm">
                    <ShoppingCart size={16} className="shrink-0" /> Add to cart
                  </button>
                  <button type="button" onClick={() => buyProduct(product)} className="btn-glass w-full !gap-1 !px-2 !py-1.5 text-xs whitespace-nowrap sm:text-sm">
                    Buy now <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="glass mt-8 rounded-3xl px-6 py-14 text-center">
          <h2 className="font-display text-xl font-semibold text-brand-deep">{products.length === 0 ? "Products coming soon" : "No products found"}</h2>
          <p className="mt-2 text-sm text-brand-ink/65">
            {products.length === 0 ? "Our team is preparing the product catalog. Please check back soon." : "Try another search or choose a different category."}
          </p>
          {products.length > 0 && <button type="button" onClick={() => { setQuery(""); setCategory("All categories"); }} className="btn-glass mt-5">Clear filters</button>}
        </div>
      )}
    </div>
  );
}
