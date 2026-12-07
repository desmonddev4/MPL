import "server-only";

import { validOrderReference } from "@/lib/order-utils";

export function getOrderTrackingUrl(reference: string) {
  if (!validOrderReference(reference)) throw new Error("A valid order reference is required to build a tracking URL.");

  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configuredUrl) throw new Error("NEXT_PUBLIC_SITE_URL must be configured to include an order tracking link.");

  let siteUrl: URL;
  try {
    siteUrl = new URL(configuredUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid HTTP or HTTPS URL.");
  }
  if ((siteUrl.protocol !== "http:" && siteUrl.protocol !== "https:") || siteUrl.username || siteUrl.password) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid HTTP or HTTPS URL.");
  }
  if (process.env.NODE_ENV === "production" && siteUrl.protocol !== "https:") {
    throw new Error("Order tracking links in production require NEXT_PUBLIC_SITE_URL to use HTTPS.");
  }

  const trackingUrl = new URL("/track-order", siteUrl.origin);
  trackingUrl.searchParams.set("reference", reference);
  return trackingUrl.toString();
}
