"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Mail, Menu, Phone, ShoppingCart, X } from "lucide-react";
import { nav, site } from "@/lib/site";
import { useCart } from "@/components/CartProvider";

export default function Navbar() {
  const { itemCount, isCartOpen, openCart } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open || isCartOpen ? "hidden" : "";
  }, [open, isCartOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`hidden bg-brand-deep text-xs text-white/80 transition-all duration-300 lg:block ${scrolled ? "h-0 overflow-hidden opacity-0" : "h-9 opacity-100"}`}>
        <div className="container-x flex h-9 items-center justify-between">
          <span>{site.address.join(", ")}</span>
          <div className="flex items-center gap-6">
            {site.phones.map((phone) => (
              <a key={phone.href} href={phone.href} className="flex items-center gap-2 hover:text-white"><Phone size={13} />{phone.label}</a>
            ))}
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-white"><Mail size={13} />{site.email}</a>
          </div>
        </div>
      </div>

      <div className="container-x pt-3">
        <nav
          aria-label="Main"
          className={`glass flex items-center justify-between rounded-full py-2 pl-2 pr-3 transition-all duration-300 ${scrolled ? "shadow-2xl" : ""}`}
        >
          <Link href="/" aria-label="Micro Products Limited home" className="ml-2 flex shrink-0 flex-col items-center gap-1">
            <span className="inline-flex w-[140px] items-center justify-center rounded-2xl border border-brand/10 bg-white p-1.5 shadow-md shadow-brand/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
              <Image src="/logo.jpeg" alt="MPL" width={112} height={36} priority className="h-auto w-[112px] rounded-xl" />
            </span>
            <span className="grid w-[140px] grid-cols-[38%_34%_28%] text-center text-[9px] font-semibold leading-4 text-brand-deep">
              <span>Micro</span>
              <span>Products</span>
              <span>Limited</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                      active ? "bg-brand text-white shadow-lg shadow-brand/30" : "text-brand-ink/75 hover:bg-white/80 hover:text-brand"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <button type="button" onClick={openCart} aria-label={itemCount ? `Open cart with ${itemCount} ${itemCount === 1 ? "item" : "items"}` : "Open cart"} aria-haspopup="dialog" aria-expanded={isCartOpen} className="relative grid h-10 w-10 place-items-center rounded-full text-brand transition hover:bg-white/80">
              <ShoppingCart size={19} />
              {itemCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">{itemCount > 99 ? "99+" : itemCount}</span>}
            </button>
            <Link href="/quote" className="btn-primary hidden !py-2.5 sm:inline-flex">
              Request a Quote <ArrowRight size={16} />
            </Link>
            <button
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white lg:hidden"
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile sheet */}
      <div className={`fixed inset-0 -z-10 bg-brand-deep/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setOpen(false)} />
      <div className={`container-x lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div className={`glass mt-2 origin-top rounded-3xl p-3 transition-all duration-300 ${open ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium text-brand-ink hover:bg-white/80">
              {n.label}<ArrowRight size={16} className="text-brand/60" />
            </Link>
          ))}
          <Link href="/quote" className="btn-primary mt-2 w-full">Request a Quote</Link>
        </div>
      </div>
    </header>
  );
}