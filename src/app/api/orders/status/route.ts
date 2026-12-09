import { NextResponse } from "next/server";
import { reconcileOrderPayment, getOrderByReference } from "@/lib/payments";
import { normalizeOrderReference, validOrderReference } from "@/lib/order-utils";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const reference = normalizeOrderReference(new URL(request.url).searchParams.get("reference") ?? "");
  if (!validOrderReference(reference)) {
    return NextResponse.json({ error: "A valid order reference is required." }, { status: 400 });
  }

  try {
    let order = await getOrderByReference(reference);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

    if (order.payment_status === "pending" && Date.now() - Date.parse(order.created_at) >= 5 * 60 * 1000) {
      const { data: claimed, error } = await getSupabaseAdmin()
        .rpc("claim_payment_reconciliation", { p_reference: reference });
      if (error) throw new Error(`Could not schedule payment reconciliation: ${error.message}`);
      if (claimed === true) {
        try {
          await reconcileOrderPayment(order);
        } catch (error) {
          console.error(`Payment reconciliation failed for ${reference}.`, error);
        }
        order = await getOrderByReference(reference);
        if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }
    }

    return NextResponse.json({
      reference: order.reference,
      status: order.status,
      paymentStatus: order.payment_status,
      total: Number(order.total_ghs),
      createdAt: order.created_at,
      confirmationSmsStatus: await getConfirmationSmsStatus(order),
    });
  } catch (error) {
    console.error("Could not retrieve order status.", error);
    return NextResponse.json({ error: "Order status is temporarily unavailable." }, { status: 503 });
  }

  async function getConfirmationSmsStatus(order: { id: string; payment_status: string; sms_consent: boolean }) {
    if (order.payment_status !== "paid") return "not_ready";
    if (!order.sms_consent) return "not_requested";

    const { data, error } = await getSupabaseAdmin()
      .from("sms_notifications")
      .select("status")
      .eq("order_id", order.id)
      .eq("notification_type", "customer_order_confirmed")
      .maybeSingle();
    if (error) throw new Error(`Could not retrieve confirmation SMS status: ${error.message}`);
    return data?.status ?? "pending";
  }
}
