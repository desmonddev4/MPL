import type { Metadata } from "next";
import CartPageContent from "@/components/CartPageContent";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your selected products and send an order enquiry to Micro Product.",
};

export default function CartPage() {
  return <CartPageContent />;
}
