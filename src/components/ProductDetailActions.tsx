"use client";

import { ArrowRight, MessageCircle, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";
import type { Product } from "@/lib/content";
import { site } from "@/lib/site";

export default function ProductDetailActions({ product }: { product: Product }) {
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const message = `Hello, I am interested in ${product.title}. Please confirm the exact specifications, current price and availability.`;
  const whatsappUrl = `${site.whatsapp}?text=${encodeURIComponent(message)}`;

  const addToCart = () => {
    addItem(product.id);
    setAdded(true);
    showToast({ title: "Added to cart", description: product.title, variant: "success" });
    openCart();
  };

  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <button type="button" onClick={addToCart} className="btn-primary min-h-12 w-full !px-4 !py-3 whitespace-nowrap sm:col-span-2">
        <ShoppingCart size={17} className="shrink-0" />
        {added ? "Added to cart" : "Add to cart"}
      </button>
      <button type="button" onClick={() => router.push(`/checkout?buyNow=${encodeURIComponent(product.id)}`)} className="btn-glass min-h-12 w-full !px-3 !py-3 whitespace-nowrap">
        Buy now <ArrowRight size={17} />
      </button>
      <a href={whatsappUrl} className="btn-glass min-h-12 w-full !gap-2 !px-3 !py-3 whitespace-nowrap">
        <MessageCircle size={17} className="shrink-0 text-[#25D366]" />
        Ask about this product
      </a>
      <span className="sr-only" aria-live="polite">{added ? `${product.title} added to cart.` : ""}</span>
    </div>
  );
}
