import type { Metadata } from "next";
import { Sora, DM_Sans } from "next/font/google";
import "./globals.css";
import ScrollReveal from "@/components/ScrollReveal";
import { CartProvider } from "@/components/CartProvider";
import SiteChrome from "@/components/SiteChrome";
import { ToastProvider } from "@/components/ToastProvider";

const display = Sora({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600", "700"] });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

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
