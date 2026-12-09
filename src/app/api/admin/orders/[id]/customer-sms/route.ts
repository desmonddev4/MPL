import { NextResponse } from "next/server";
import { getOrderTrackingUrl } from "@/lib/order-tracking";
import { sendOrderNotification } from "@/lib/notifications";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  const { data: order, error } = await getSupabaseAdmin().from("orders")
    .select("id, reference, total_ghs, customer_phone, sms_consent, payment_status")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("Could not load order for customer SMS retry.", error);
    return NextResponse.json({ error: "Order could not be loaded." }, { status: 500 });
  }
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.payment_status !== "paid") {
    return NextResponse.json({ error: "Only paid orders can receive a confirmation SMS." }, { status: 409 });
  }
  if (!order.sms_consent) {
    return NextResponse.json({ error: "Customer did not consent to SMS updates." }, { status: 409 });
  }

  try {
    const trackingUrl = getOrderTrackingUrl(order.reference);
    const result = await sendOrderNotification({
      orderId: order.id,
      type: "customer_order_confirmed",
      recipient: order.customer_phone,
      content: `Payment received. Your Micro Product order ${order.reference} is confirmed for GH₵${Number(order.total_ghs).toFixed(2)}. Track your order: ${trackingUrl}`,
    });
    if (!result.sent) {
      return NextResponse.json({ error: result.error || "Customer confirmation SMS could not be sent." }, { status: 502 });
    }
    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error(`Could not retry customer confirmation SMS for ${order.reference}.`, error);
    return NextResponse.json({ error: "Customer confirmation SMS could not be sent." }, { status: 500 });
  }
}
