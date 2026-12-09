import { NextResponse } from "next/server";
import { sendOutForDeliverySms } from "@/lib/notifications";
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
    .select("id, reference, status, customer_phone, sms_consent, vehicle_registration, driver_phone")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("Could not load order for delivery SMS retry.", error);
    return NextResponse.json({ error: "Order could not be loaded." }, { status: 500 });
  }
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status !== "out_for_delivery") {
    return NextResponse.json({ error: "The delivery-details SMS is available when the order is out for delivery." }, { status: 409 });
  }
  if (!order.sms_consent) {
    return NextResponse.json({ error: "Customer did not consent to SMS updates." }, { status: 409 });
  }

  try {
    const result = await sendOutForDeliverySms({
      orderId: order.id,
      reference: order.reference,
      customerPhone: order.customer_phone,
      smsConsent: order.sms_consent,
      vehicleRegistration: order.vehicle_registration,
      driverPhone: order.driver_phone,
    });
    if (!result.sent) {
      return NextResponse.json({ error: result.error || "Delivery SMS could not be sent." }, { status: 502 });
    }
    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error(`Could not retry delivery SMS for ${order.reference}.`, error);
    return NextResponse.json({ error: "Delivery SMS could not be sent." }, { status: 500 });
  }
}
