import { NextResponse } from "next/server";
import { getOrderByReference, reconcileOrderPayment } from "@/lib/payments";
import { isRecord, validOrderReference } from "@/lib/order-utils";
import { verifyPaystackWebhookSignature } from "@/lib/paystack";

export async function POST(request: Request) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    console.error("Paystack webhook cannot be verified: PAYSTACK_SECRET_KEY is missing.");
    return NextResponse.json({ error: "Webhook verification is not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature") ?? "";
  if (!verifyPaystackWebhookSignature(rawBody, signature, secretKey)) {
    return NextResponse.json({ error: "Invalid Paystack webhook signature." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid webhook body." }, { status: 400 });
  }
  if (!isRecord(payload)) return NextResponse.json({ error: "Invalid webhook body." }, { status: 400 });
  if (payload.event !== "charge.success") return NextResponse.json({ received: true });

  if (!isRecord(payload.data) || typeof payload.data.reference !== "string" ||
    !validOrderReference(payload.data.reference)) {
    return NextResponse.json({ error: "Webhook is missing a valid order reference." }, { status: 400 });
  }

  const reference = payload.data.reference;
  try {
    const order = await getOrderByReference(reference);
    if (!order) {
      console.error(`Paystack sent a successful charge for unknown order ${reference}.`);
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const verifiedStatus = await reconcileOrderPayment(order);
    if (verifiedStatus !== "success") {
      return NextResponse.json({ error: "Paystack has not confirmed this payment." }, { status: 503 });
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error(`Could not verify Paystack webhook for ${reference}.`, error);
    return NextResponse.json({ error: "Payment webhook could not be verified." }, { status: 503 });
  }
}
