import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import ScrollReveal from "@/components/ScrollReveal";
import { CartProvider } from "@/components/CartProvider";
import SiteChrome from "@/components/SiteChrome";
import { ToastProvider } from "@/components/ToastProvider";

const display = localFont({
  src: "./fonts/sora-latin.woff2",
  variable: "--font-display",
  weight: "500 700",
});
const body = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  variable: "--font-body",
  weight: "100 1000",
});

export const metadata: Metadata = {
  title: { default: "Micro Product (GH) Limited | IT, Networking, CCTV & Telecommunications", template: "%s | Micro Product (GH) Limited" },
  description: "IT and telecommunications company in Accra: system consultancy, networking, PBX, CCTV, access control, IT support and computer hardware since 1996.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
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
