import { NextResponse } from "next/server";
import { normalizeGhanaPhone } from "@/lib/order-utils";
import { sendOrderNotification } from "@/lib/notifications";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid order id." }, { status: 400 });

  const ownerPhone = process.env.ORDER_NOTIFICATION_PHONE
    ? normalizeGhanaPhone(process.env.ORDER_NOTIFICATION_PHONE)
    : null;
  if (!ownerPhone) return NextResponse.json({ error: "Owner phone is missing or invalid." }, { status: 503 });

  const { data: order, error } = await getSupabaseAdmin().from("orders")
    .select("id, reference, customer_name, total_ghs, payment_status")
    .eq("id", id).maybeSingle();
  if (error) {
    console.error("Could not load order for owner SMS retry.", error);
    return NextResponse.json({ error: "Order could not be loaded." }, { status: 500 });
  }
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const paymentNote = order.payment_status === "paid"
    ? "Payment confirmed."
    : `Payment status: ${order.payment_status}.`;
  const result = await sendOrderNotification({
    orderId: order.id,
    type: "owner_order",
    recipient: ownerPhone,
    content: `Order ${order.reference}: ${order.customer_name}, GH₵${Number(order.total_ghs).toFixed(2)}. ${paymentNote}`,
  });
  if (!result.sent) {
    return NextResponse.json({ error: result.error || "Owner SMS could not be sent." }, { status: 502 });
  }
  return NextResponse.json({ sent: true });
}
