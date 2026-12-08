import type { Metadata } from "next";
import "./globals.css";
import ScrollReveal from "@/components/ScrollReveal";
import { CartProvider } from "@/components/CartProvider";
import SiteChrome from "@/components/SiteChrome";
import { ToastProvider } from "@/components/ToastProvider";

export const metadata: Metadata = {
  title: { default: "Micro Product (Gh) Limited | IT, Networking, CCTV & Telecommunications", template: "%s | Micro Product (Gh) Limited" },
  description: "IT and telecommunications company in Accra: system consultancy, networking, PABX, CCTV, access control, IT support and computer hardware since 1996.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="font-sans">
        <CartProvider>
          <ToastProvider>
            <ScrollReveal />
            <SiteChrome>{children}</SiteChrome>
          </ToastProvider>
        </CartProvider>
      </body>
    </html>
  );
}
