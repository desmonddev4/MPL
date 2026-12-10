import { NextResponse } from "next/server";
import { getOrderByReference, reconcileOrderPayment } from "@/lib/payments";
import { validOrderReference } from "@/lib/order-utils";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const reference = requestUrl.searchParams.get("reference") ?? "";
  const directPurchase = requestUrl.searchParams.get("directPurchase") === "1";
  if (!validOrderReference(reference)) {
    return NextResponse.json({ error: "A valid order reference is required." }, { status: 400 });
  }

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configuredSiteUrl) {
    return NextResponse.json({ error: "NEXT_PUBLIC_SITE_URL is not configured." }, { status: 503 });
  }

  const returnUrl = new URL(`/checkout/return?reference=${encodeURIComponent(reference)}`, configuredSiteUrl);
  if (directPurchase) returnUrl.searchParams.set("directPurchase", "1");
  try {
    const order = await getOrderByReference(reference);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    await reconcileOrderPayment(order);
  } catch (error) {
    console.error(`Could not verify Paystack return for ${reference}.`, error);
  }

  return NextResponse.redirect(returnUrl, 303);
}
