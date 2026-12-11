"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { PageHero } from "@/components/PagePrimitives";
import { useCart } from "@/components/CartProvider";
import ProductImageWithWatermark from "@/components/ProductImageWithWatermark";
import { formatPrice } from "@/lib/content";
import { site } from "@/lib/site";
import { useStoreProducts } from "@/lib/useStoreProducts";

export default function CartPageContent() {
  const { items, hydrated, storageWarning, setQuantity, removeItem } = useCart();
  const { products, loading: productsLoading, error: productsError } = useStoreProducts();
  const cartLines = items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const subtotal = cartLines.reduce((total, item) => total + item.product.priceGhs * item.quantity, 0);
  const pricesConfirmed = cartLines.length > 0 && cartLines.every(({ product }) => product.priceConfirmed);
  const orderMessage = [
    "Hello, I would like to enquire about the following products:",
    ...cartLines.map(({ product, quantity }) => `- ${quantity} x ${product.title} (${formatPrice(product.priceGhs)} indicative each)`),
    `Indicative subtotal: ${formatPrice(subtotal)}`,
    "Please confirm current pricing, availability and delivery options.",
  ].join("\n");
  const orderUrl = `${site.whatsapp}?text=${encodeURIComponent(orderMessage)}`;

  return (
    <>
      <PageHero eyebrow="Your cart" title="Review your selected products." description="Check quantities and send your list to our team to confirm current availability and pricing." />
      <section className="section pt-0">
        <div className="container-x">
          {storageWarning && <p role="status" className="mb-5 rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-900">{storageWarning}</p>}
          {productsError && <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-50 p-4 text-sm text-red-800">{productsError} Please reload before checking out.</p>}
          {!hydrated ? (
            <div className="glass mx-auto max-w-2xl rounded-[2rem] p-10 text-center text-brand-ink/65">Loading your saved cart...</div>
          ) : productsLoading ? (
            <div className="glass mx-auto max-w-2xl rounded-[2rem] p-10 text-center text-brand-ink/65">Loading cart products...</div>
          ) : cartLines.length === 0 ? (
            <div data-scroll-reveal className="glass mx-auto max-w-2xl rounded-[2rem] p-8 text-center sm:p-12">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand/10 text-brand"><ShoppingBag size={28} /></span>
              <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">Your cart is empty</h2>
              <p className="mx-auto mt-3 max-w-md leading-relaxed text-brand-ink/65">Browse the catalog and add products you are interested in. You can adjust quantities here before sending an enquiry.</p>
              <Link href="/shop" className="btn-primary mt-7">Browse products <ArrowRight size={16} /></Link>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
              <div className="space-y-3">
                {cartLines.map(({ product, quantity }) => (
                  <article key={product.id} className="glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center">
                    <div className={`product-media relative aspect-square w-24 shrink-0 ${product.originalBackground ? "bg-white" : product.photo ? "bg-brand-deep" : "bg-brand-mist"}`}>
                      <ProductImageWithWatermark src={product.image} alt={product.imageAlt} fill sizes="96px" unoptimized={product.image.startsWith("http")} className={product.originalBackground || product.photo ? "object-cover" : "object-contain p-3"} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-brand-signal">{product.category}</p>
                      <h2 className="mt-1 font-display text-lg font-semibold text-brand-deep">{product.title}</h2>
                      <p className="mt-1 text-sm text-brand-ink/60">{formatPrice(product.priceGhs)} <span className="text-xs">({product.priceConfirmed ? "each" : "indicative each"})</span></p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="flex items-center rounded-full border border-brand/10 bg-white/70 p-1">
                        <button type="button" onClick={() => setQuantity(product.id, quantity - 1)} aria-label={`Decrease ${product.title} quantity`} className="grid h-8 w-8 place-items-center rounded-full text-brand hover:bg-brand/5"><Minus size={15} /></button>
                        <span className="min-w-8 text-center text-sm font-semibold text-brand-deep">{quantity}</span>
                        <button type="button" onClick={() => setQuantity(product.id, quantity + 1)} aria-label={`Increase ${product.title} quantity`} className="grid h-8 w-8 place-items-center rounded-full text-brand hover:bg-brand/5"><Plus size={15} /></button>
                      </div>
                      <button type="button" onClick={() => removeItem(product.id)} aria-label={`Remove ${product.title} from cart`} className="grid h-9 w-9 place-items-center rounded-full text-brand-ink/45 transition hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="glass h-fit rounded-2xl p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-brand-deep">Order summary</h2>
                <div className="mt-5 flex items-center justify-between border-t border-brand/10 pt-4 text-sm text-brand-ink/65">
                  <span>{pricesConfirmed ? "Subtotal" : "Indicative subtotal"}</span>
                  <strong className="font-display text-xl text-brand-deep">{formatPrice(subtotal)}</strong>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-brand-ink/55">
                  {pricesConfirmed
                    ? "Delivery charges, if applicable, are shown at checkout."
                    : "These are sample prices. You can continue to checkout, but payment stays disabled until the owner confirms them."}
                </p>
                <Link href="/checkout" className="btn-primary mt-5 w-full"><ArrowRight size={16} /> Proceed to checkout</Link>
                <a href={orderUrl} className="btn-primary mt-5 w-full"><ArrowRight size={16} /> Send order enquiry</a>
                <Link href="/shop" className="mt-4 block text-center text-sm font-semibold text-brand hover:underline">Continue shopping</Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
