import { MessageCircle } from "lucide-react";
import { formatPrice, type Product } from "@/lib/content";
import { site } from "@/lib/site";

export default function WhatsAppProductLink({ product, className = "" }: { product: Product; className?: string }) {
  const details = product.details || product.text || "Please share more information about this product.";
  const message = [
    "Hello, I’m interested in this product:",
    "",
    `Product: ${product.title}`,
    `Category: ${product.category}`,
    `Details: ${details}`,
    `Listed price: ${formatPrice(product.priceGhs)}${product.priceConfirmed ? "" : " (indicative)"}`,
    "",
    "Please confirm the current price, availability and specifications.",
    "Additional message:",
  ].join("\n");

  return (
    <a
      href={`${site.whatsapp}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noreferrer"
      aria-label={`Ask about ${product.title} on WhatsApp`}
      title={`Ask about ${product.title} on WhatsApp`}
      className={`grid h-10 w-10 place-items-center rounded-full bg-[#25D366] text-white shadow-md transition hover:scale-105 hover:bg-[#1ebe5d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] ${className}`}
    >
      <MessageCircle size={20} aria-hidden="true" />
    </a>
  );
}
