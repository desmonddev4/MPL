"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, ShoppingCart, Trash2, X } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import ProductImageWithWatermark from "@/components/ProductImageWithWatermark";
import { formatPrice } from "@/lib/content";
import { useStoreProducts } from "@/lib/useStoreProducts";

export default function CartDrawer() {
  const { items, itemCount, hydrated, storageWarning, isCartOpen, closeCart, setQuantity, removeItem } = useCart();
  const { products, loading: productsLoading, error: productsError } = useStoreProducts();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const cartLines = items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const subtotal = cartLines.reduce((total, item) => total + item.product.priceGhs * item.quantity, 0);
  const pricesConfirmed = cartLines.length > 0 && cartLines.every(({ product }) => product.priceConfirmed);

  useEffect(() => {
    if (!isCartOpen) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [closeCart, isCartOpen]);

  return (
    <div
      className={`fixed inset-0 z-[60] flex justify-end transition-colors duration-300 ${isCartOpen ? "bg-brand-deep/45 backdrop-blur-[2px]" : "pointer-events-none bg-transparent"}`}
      aria-hidden={!isCartOpen}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeCart();
      }}
    >
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal={isCartOpen ? true : undefined}
        aria-labelledby="cart-drawer-title"
        aria-hidden={!isCartOpen}
        className={`flex h-full w-full max-w-md flex-col border-l border-white/60 bg-[#F7F8FF] shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${isCartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-center justify-between border-b border-brand/10 bg-white/80 px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-signal">Your selection</p>
            <h2 id="cart-drawer-title" className="mt-1 font-display text-xl font-semibold text-brand-deep">Shopping cart</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            tabIndex={isCartOpen ? 0 : -1}
            className="grid h-10 w-10 place-items-center rounded-full bg-brand/5 text-brand transition hover:bg-brand/10"
          >
            <X size={19} />
          </button>
        </header>

        {storageWarning && (
          <p role="status" className="mx-5 mt-4 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:mx-7">
            {storageWarning}
          </p>
        )}

        {!hydrated || productsLoading ? (
          <div className="grid flex-1 place-items-center px-6 text-center text-sm text-brand-ink/60">Loading your saved cart...</div>
        ) : productsError ? (
          <div role="alert" className="grid flex-1 content-center px-7 text-center text-sm text-red-800">{productsError} Please reload the page.</div>
        ) : cartLines.length === 0 ? (
          <div className="grid flex-1 content-center justify-items-center px-7 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand/10 text-brand"><ShoppingBag size={27} /></span>
            <h3 className="mt-5 font-display text-lg font-semibold text-brand-deep">Your cart is empty</h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-brand-ink/60">Add products from the catalog and they will appear here.</p>
            <Link href="/shop" onClick={closeCart} tabIndex={isCartOpen ? 0 : -1} className="btn-primary mt-6">
              Browse products <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5 sm:px-7">
              <p className="mb-1 text-xs font-medium text-brand-ink/55">
                {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
              </p>
              {cartLines.map(({ product, quantity }) => (
                <article key={product.id} className="flex gap-3 rounded-2xl border border-brand/10 bg-white p-3 shadow-sm">
                  <div className={`product-media relative aspect-square w-[76px] shrink-0 ${product.originalBackground ? "bg-white" : product.photo ? "bg-brand-deep" : "bg-brand-mist"}`}>
                    <ProductImageWithWatermark
                      src={product.image}
                      alt={product.imageAlt}
                      fill
                      sizes="76px"
                      unoptimized={product.image.startsWith("http")}
                      className={product.originalBackground || product.photo ? "object-cover" : "object-contain p-2"}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-semibold text-brand-deep">{product.title}</p>
                    <p className="mt-1 text-xs text-brand-ink/55">{formatPrice(product.priceGhs)} <span className="text-[10px]">({product.priceConfirmed ? "each" : "indicative each"})</span></p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-brand/10 bg-brand-mist/50 p-0.5">
                        <button
                          type="button"
                          onClick={() => setQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease ${product.title} quantity`}
                          tabIndex={isCartOpen ? 0 : -1}
                          className="grid h-7 w-7 place-items-center rounded-full text-brand hover:bg-white"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold text-brand-deep">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(product.id, quantity + 1)}
                          aria-label={`Increase ${product.title} quantity`}
                          tabIndex={isCartOpen ? 0 : -1}
                          className="grid h-7 w-7 place-items-center rounded-full text-brand hover:bg-white"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Remove ${product.title} from cart`}
                        tabIndex={isCartOpen ? 0 : -1}
                        className="grid h-8 w-8 place-items-center rounded-full text-brand-ink/45 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <footer className="border-t border-brand/10 bg-white px-5 pb-6 pt-4 sm:px-7">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-brand-ink/65">{pricesConfirmed ? "Subtotal" : "Indicative subtotal"}</span>
                <strong className="font-display text-xl text-brand-deep">{formatPrice(subtotal)}</strong>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-brand-ink/55">
                {pricesConfirmed ? "Delivery charges are agreed with you by phone before dispatch and are not included in online payment." : "Sample prices only; the owner must confirm them before payment."}
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                tabIndex={isCartOpen ? 0 : -1}
                className="btn-primary mt-4 w-full"
              >
                Proceed to checkout <ArrowRight size={16} />
              </Link>
              <Link
                href="/cart"
                onClick={closeCart}
                tabIndex={isCartOpen ? 0 : -1}
                className="mt-3 block text-center text-sm font-semibold text-brand hover:underline"
              >
                Review full cart
              </Link>
              <button
                type="button"
                onClick={closeCart}
                tabIndex={isCartOpen ? 0 : -1}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 text-sm font-semibold text-brand hover:underline"
              >
                <ShoppingCart size={15} /> Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
