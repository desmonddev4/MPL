"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Mail, Menu, Phone, ShoppingCart, X } from "lucide-react";
import { nav, site } from "@/lib/site";
import { useCart } from "@/components/CartProvider";
import styles from "./Navbar.module.css";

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
    <>
    <header className={styles.header}>
      {/* Knocks the white out of logo.jpeg: the whiter a pixel, the more transparent it becomes. */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
        <filter id="mpl-knockout" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.276 -0.93 -0.094 0 1.3"
            result="knocked"
          />
          <feComposite in="knocked" in2="SourceAlpha" operator="in" />
        </filter>
      </svg>
      <div className={`${styles.topBar} ${scrolled ? styles.topBarCollapsed : ""}`}>
        <div className={`${styles.container} ${styles.topBarContent}`}>
          <span className={styles.addressCard}>{site.address.join(", ")}</span>
          <div className={styles.contactLinks}>
            {site.phones.map((phone) => (
              <a key={phone.href} href={phone.href} className={styles.contactLink}><Phone size={13} />{phone.label}</a>
            ))}
            <a href={`mailto:${site.email}`} className={styles.contactLink}><Mail size={13} />{site.email}</a>
          </div>
        </div>
      </div>

      <div className={`${styles.container} ${styles.navContainer}`}>
        <nav
          aria-label="Main"
          className={`${styles.nav} ${scrolled ? styles.navScrolled : ""}`}
        >
          {/* Brand wordmark sits centered beneath the logo. */}
          <Link href="/" aria-label="Micro Product Limited home" className={styles.brand}>
            <Image src="/logo.jpeg" alt="MPL" width={112} height={36} priority className={styles.logo} />
            <span className={styles.wordmark} aria-hidden="true">
              <span>Micro</span>
              <span>Product</span>
              <span>Limited</span>
            </span>
          </Link>

          <ul className={styles.navLinks}>
            {nav.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`${styles.navLink} ${active ? styles.navLinkActive : styles.navLinkInactive}`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className={styles.actions}>
            <button type="button" onClick={openCart} aria-label={itemCount ? `Open cart with ${itemCount} ${itemCount === 1 ? "item" : "items"}` : "Open cart"} aria-haspopup="dialog" aria-expanded={isCartOpen} className={styles.cartButton}>
              <ShoppingCart size={19} />
              {itemCount > 0 && <span className={styles.cartBadge}>{itemCount > 99 ? "99+" : itemCount}</span>}
            </button>
            <Link href="/quote" className={`${styles.quoteButton} ${styles.quoteButtonDesktop}`}>
              Request a Quote <ArrowRight size={16} />
            </Link>
            <button
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className={styles.menuButton}
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile sheet */}
      <div className={`${styles.mobileOverlay} ${open ? styles.mobileOverlayVisible : ""}`} onClick={() => setOpen(false)} />
      <div className={`${styles.container} ${styles.mobileSheet} ${open ? styles.mobileSheetOpen : ""}`}>
        <div className={`${styles.mobilePanel} ${open ? styles.mobilePanelOpen : ""}`}>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={styles.mobileLink}>
              {n.label}<ArrowRight size={16} />
            </Link>
          ))}
          <a href={site.whatsapp} className={styles.mobileLink}>
            WhatsApp {site.whatsappNumber}
          </a>
          <Link href="/quote" className={`${styles.quoteButton} ${styles.quoteButtonMobile}`}>Request a Quote</Link>
        </div>
      </div>
    </header>
    <div className={styles.floatingWhatsAppContainer}>
      <span id="whatsapp-help-tooltip" role="tooltip" className={styles.floatingWhatsAppTooltip}>
        We are here to help 👋
      </span>
      <a
        href={site.whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
        aria-describedby="whatsapp-help-tooltip"
        className={styles.floatingWhatsApp}
      >
        <Image src="/media/whatsapp%20icon.jpg" alt="" width={72} height={72} className="max-w-none rounded-full" />
      </a>
    </div>
    </>
  );
}