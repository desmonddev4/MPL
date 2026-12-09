import { NextResponse } from "next/server";
import { normalizeGhanaPhone, isRecord } from "@/lib/order-utils";
import { getOrderTrackingUrl } from "@/lib/order-tracking";
import { sendOrderNotification } from "@/lib/notifications";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };
type EditableStatus = "processing" | "out_for_delivery" | "delivered";
const nextStatuses: Record<string, EditableStatus[]> = {
  paid: ["processing"],
  processing: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: ["delivered"],
};

export async function DELETE(_request: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  const { data: deleted, error } = await getSupabaseAdmin()
    .from("orders")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete order.", error);
    return NextResponse.json({ error: "Order could not be deleted." }, { status: 500 });
  }
  if (!deleted) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  return NextResponse.json({ deleted: true });
}

export async function PATCH(request: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const { id } = await params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Order update must be valid JSON." }, { status: 400 });
  }
  if (!isRecord(payload) || typeof payload.status !== "string" ||
    !["processing", "out_for_delivery", "delivered"].includes(payload.status)) {
    return NextResponse.json({ error: "Choose a valid order status." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: order, error: orderError } = await supabase.from("orders")
    .select("id, reference, status, payment_status, delivery_rate_agreed, sms_consent, customer_name, customer_phone, vehicle_registration, driver_phone")
    .eq("id", id).maybeSingle();
  if (orderError) {
    console.error("Could not load order for update.", orderError);
    return NextResponse.json({ error: "Order could not be loaded." }, { status: 500 });
  }
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.payment_status !== "paid") {
    return NextResponse.json({ error: "Only paid orders can move to fulfillment." }, { status: 409 });
  }

  const status = payload.status as EditableStatus;
  if (!nextStatuses[order.status]?.includes(status)) {
    return NextResponse.json({ error: "That order status transition is not allowed." }, { status: 409 });
  }
  if ((status === "processing" || status === "out_for_delivery") &&
    !order.delivery_rate_agreed && payload.deliveryRateAgreed !== true) {
    return NextResponse.json({
      error: "Call the customer and record their agreement to the delivery charge before proceeding.",
    }, { status: 409 });
  }

  const vehicleRegistration = typeof payload.vehicleRegistration === "string"
    ? payload.vehicleRegistration.trim().toUpperCase() : order.vehicle_registration;
  const driverPhoneInput = typeof payload.driverPhone === "string" ? payload.driverPhone.trim() : order.driver_phone;
  const driverPhone = driverPhoneInput ? normalizeGhanaPhone(driverPhoneInput) : null;
  if (status === "out_for_delivery" || status === "delivered") {
    if (!vehicleRegistration || !/^[A-Z0-9 -]{2,20}$/.test(vehicleRegistration)) {
      return NextResponse.json({ error: "Enter the delivery vehicle registration (2–20 letters or numbers)." }, { status: 400 });
    }
    if (!driverPhone) return NextResponse.json({ error: "Enter a valid Ghanaian driver phone number." }, { status: 400 });
  }

  const update: Record<string, string | boolean> = { status };
  if (payload.deliveryRateAgreed === true) update.delivery_rate_agreed = true;
  if (vehicleRegistration) update.vehicle_registration = vehicleRegistration;
  if (driverPhone) update.driver_phone = driverPhone;
  const { error: updateError } = await supabase.from("orders").update(update).eq("id", id);
  if (updateError) {
    console.error("Could not update order status.", updateError);
    return NextResponse.json({ error: "Order status could not be updated." }, { status: 500 });
  }

  let notificationError: string | null = null;
  if (status === "delivered") {
    if (!order.sms_consent) {
      notificationError = "Customer did not consent to SMS updates.";
    } else {
      try {
        const trackingUrl = getOrderTrackingUrl(order.reference);
        const result = await sendOrderNotification({
          orderId: order.id,
          type: "customer_delivered",
          recipient: order.customer_phone,
          content: `Your Micro Product order ${order.reference} has been delivered. Vehicle: ${vehicleRegistration}. Driver: ${driverPhone}. Track your order: ${trackingUrl}`,
        });
        notificationError = result.error;
      } catch (error) {
        notificationError = error instanceof Error ? error.message : "Customer delivery SMS could not be prepared.";
        console.error(`Could not prepare customer delivery SMS for ${order.reference}.`, error);
      }
    }
  }

  return NextResponse.json({ updated: true, notificationError });
}
