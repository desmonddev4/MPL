import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { initiatePaystackCheckout } from "@/lib/paystack";
import { GHANA_REGIONS } from "@/lib/delivery-regions";
import { normalizeGhanaPhone, isRecord } from "@/lib/order-utils";
import { sendOrderNotification } from "@/lib/notifications";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

type CheckoutLine = { productId: string; quantity: number };

function validText(value: unknown, maxLength: number) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Online checkout is not configured yet." }, { status: 503 });
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 20_000) return NextResponse.json({ error: "Checkout details are too large." }, { status: 413 });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Checkout details must be valid JSON." }, { status: 400 });
  }
  if (!isRecord(payload)) {
    return NextResponse.json({ error: "Complete the required contact and delivery fields." }, { status: 400 });
  }
  if (!Array.isArray(payload.items) ||
    typeof payload.name !== "string" || typeof payload.phone !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.addressLine !== "string" || typeof payload.city !== "string" ||
    typeof payload.region !== "string" || typeof payload.smsConsent !== "boolean" ||
    !validText(payload.name, 120) || !validText(payload.phone, 40) ||
    !validText(payload.email, 254) ||
    !validText(payload.addressLine, 240) || !validText(payload.city, 100) ||
    !validText(payload.region, 100)) {
    return NextResponse.json({ error: "Complete the required contact and delivery fields." }, { status: 400 });
  }
  if (!GHANA_REGIONS.some((region) => region === payload.region)) {
    return NextResponse.json({ error: "Select a valid Ghanaian delivery region." }, { status: 400 });
  }

  if (payload.deliveryNotes !== undefined && typeof payload.deliveryNotes !== "string") {
    return NextResponse.json({ error: "Delivery instructions must be text." }, { status: 400 });
  }
  const phone = normalizeGhanaPhone(payload.phone);
  if (!phone) {
    return NextResponse.json({ error: "Enter a valid Ghanaian mobile number, such as +233 24 123 4567." }, { status: 400 });
  }
  const email = payload.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address for Paystack checkout." }, { status: 400 });
  }
  const deliveryNotes = typeof payload.deliveryNotes === "string" ? payload.deliveryNotes.trim().slice(0, 500) : "";

  const lines: CheckoutLine[] = [];
  for (const rawLine of payload.items) {
    if (!isRecord(rawLine) || typeof rawLine.productId !== "string" ||
      !/^[a-z0-9-]{1,80}$/.test(rawLine.productId) ||
      !Number.isInteger(rawLine.quantity) || Number(rawLine.quantity) < 1 || Number(rawLine.quantity) > 99) {
      return NextResponse.json({ error: "Your cart contains an invalid product or quantity." }, { status: 400 });
    }
    const existing = lines.find((line) => line.productId === rawLine.productId);
    if (existing) existing.quantity += Number(rawLine.quantity);
    else lines.push({ productId: rawLine.productId, quantity: Number(rawLine.quantity) });
  }
  if (lines.length === 0 || lines.length > 30 || lines.some((line) => line.quantity > 99)) {
    return NextResponse.json({ error: "Your cart must contain between 1 and 30 products." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const ids = lines.map((line) => line.productId);
  const { data: products, error: productError } = await supabase
    .from("products")
    .select("id, title, price_ghs, price_confirmed, active")
    .in("id", ids)
    .eq("active", true);
  if (productError) {
    console.error("Could not load products for checkout.", productError);
    return NextResponse.json({ error: "Products could not be verified. Please try again." }, { status: 500 });
  }

  const productById = new Map((products ?? []).map((product) => [product.id, product]));
  if (lines.some((line) => !productById.has(line.productId))) {
    return NextResponse.json({ error: "One or more products are no longer available." }, { status: 409 });
  }
  if (lines.some((line) => !productById.get(line.productId)?.price_confirmed)) {
    return NextResponse.json({
      error: "The store still has sample prices. The owner must confirm product prices before checkout can accept payment.",
    }, { status: 409 });
  }

  const { data: deliveryFee, error: deliveryFeeError } = await supabase
    .from("delivery_fees")
    .select("fee_ghs")
    .eq("region", payload.region)
    .maybeSingle();
  if (deliveryFeeError) {
    console.error("Could not load delivery fee for checkout.", deliveryFeeError);
    return NextResponse.json({ error: "Delivery fees could not be verified. Please try again." }, { status: 500 });
  }
  if (!deliveryFee || deliveryFee.fee_ghs === null) {
    return NextResponse.json({
      error: "Delivery is not yet configured for this region. Please contact us before placing your order.",
    }, { status: 409 });
  }

  const centsFor = (value: number | string) => Math.round(Number(value) * 100);
  const deliveryFeeCents = centsFor(deliveryFee.fee_ghs);
  const subtotalCents = lines.reduce((sum, line) => {
    const product = productById.get(line.productId)!;
    return sum + centsFor(product.price_ghs) * line.quantity;
  }, 0);
  if (!Number.isSafeInteger(subtotalCents) || !Number.isSafeInteger(deliveryFeeCents) ||
    deliveryFeeCents < 0 || subtotalCents <= 0 || !Number.isSafeInteger(subtotalCents + deliveryFeeCents)) {
    return NextResponse.json({ error: "The order amount is outside the supported range." }, { status: 400 });
  }
  const subtotal = subtotalCents / 100;
  const total = (subtotalCents + deliveryFeeCents) / 100;
  const reference = `MPL${Date.now().toString(36)}${randomBytes(8).toString("hex")}`.slice(0, 32);

  const { data: order, error: orderError } = await supabase.from("orders").insert({
    reference,
    customer_name: payload.name.trim(),
    customer_phone: phone,
    customer_email: email,
    sms_consent: payload.smsConsent,
    address_line: payload.addressLine.trim(),
    city: payload.city.trim(),
    region: payload.region.trim(),
    delivery_notes: deliveryNotes,
    subtotal_ghs: subtotal,
    delivery_fee_ghs: deliveryFeeCents / 100,
    total_ghs: total,
  }).select("id").single();
  if (orderError || !order) {
    console.error("Could not create checkout order.", orderError);
    return NextResponse.json({ error: "Your order could not be saved. Please try again." }, { status: 500 });
  }

  const orderItems = lines.map((line) => {
    const product = productById.get(line.productId)!;
    const unitPriceCents = centsFor(product.price_ghs);
    return {
      order_id: order.id,
      product_id: product.id,
      product_title: product.title,
      quantity: line.quantity,
      unit_price_ghs: unitPriceCents / 100,
      line_total_ghs: (unitPriceCents * line.quantity) / 100,
    };
  });
  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
  if (itemsError) {
    const { error: cleanupError } = await supabase.from("orders").delete().eq("id", order.id);
    if (cleanupError) console.error("Could not remove incomplete checkout order.", cleanupError);
    console.error("Could not save checkout order items.", itemsError);
    return NextResponse.json({ error: "Your order could not be saved. Please try again." }, { status: 500 });
  }

  let checkout: Awaited<ReturnType<typeof initiatePaystackCheckout>>;
  try {
    checkout = await initiatePaystackCheckout({
      reference,
      amountGhs: total,
      email,
      customerName: payload.name.trim(),
      customerPhone: phone,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Paystack checkout could not be initialized.";
    const { error: updateError } = await supabase.from("orders")
      .update({ payment_status: "failed", status: "payment_failed" })
      .eq("id", order.id);
    if (updateError) console.error("Could not record checkout initialization failure.", updateError);
    console.error("Could not initialize Paystack checkout.", error);
    return NextResponse.json({ error: message, reference }, { status: 502 });
  }

  const { error: checkoutSaveError } = await supabase.from("orders")
    .update({ payment_checkout_id: checkout.accessCode })
    .eq("id", order.id);
  if (checkoutSaveError) {
    console.error("Could not save Paystack checkout access code.", checkoutSaveError);
    const { error: markFailedError } = await supabase.from("orders")
      .update({ payment_status: "failed", status: "payment_failed" })
      .eq("id", order.id);
    if (markFailedError) console.error("Could not record checkout reference failure.", markFailedError);
    return NextResponse.json({ error: "Checkout could not be prepared. Please try again.", reference }, { status: 500 });
  }

  const ownerPhoneSetting = process.env.ORDER_NOTIFICATION_PHONE;
  const ownerPhone = ownerPhoneSetting ? normalizeGhanaPhone(ownerPhoneSetting) : null;
  if (ownerPhone) {
    try {
      const { error: notificationError } = await sendOrderNotification({
        orderId: order.id,
        type: "owner_order",
        recipient: ownerPhone,
        content: `New store order ${reference}: ${payload.name.trim()}, GH₵${total.toFixed(2)}. Payment is pending.`,
      });
      if (notificationError) console.error("Owner order SMS was not sent.", notificationError);
    } catch (error) {
      console.error("Could not record owner order SMS.", error);
    }
  } else {
    console.error("Owner order SMS was not sent: ORDER_NOTIFICATION_PHONE is missing or invalid.");
  }

  return NextResponse.json({ checkoutUrl: checkout.checkoutUrl, reference });
}
