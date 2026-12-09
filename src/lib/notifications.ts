import "server-only";

import { getOrderTrackingUrl } from "@/lib/order-tracking";
import { formatGhanaPhone, normalizeGhanaPhone } from "@/lib/order-utils";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { sendSms } from "@/lib/sms-provider";

type NotificationType = "owner_order" | "customer_order_confirmed" | "customer_out_for_delivery" | "customer_delivered";

export async function sendOrderNotification(input: {
  orderId: string;
  type: NotificationType;
  recipient: string;
  content: string;
}) {
  const supabase = getSupabaseAdmin();
  const { data: existing, error: lookupError } = await supabase
    .from("sms_notifications")
    .select("id, status")
    .eq("order_id", input.orderId)
    .eq("notification_type", input.type)
    .maybeSingle();
  if (lookupError) throw new Error(`Unable to check SMS notification history: ${lookupError.message}`);
  if (existing?.status === "sent") return { sent: true, alreadySent: true, error: null };
  if (existing?.status === "pending") return { sent: false, alreadySent: false, error: "This SMS is already being processed." };

  if (existing) {
    const { error } = await supabase.from("sms_notifications")
      .update({ status: "pending", recipient_phone: input.recipient, error_message: null })
      .eq("id", existing.id);
    if (error) throw new Error(`Unable to prepare SMS retry: ${error.message}`);
  } else {
    const { error } = await supabase.from("sms_notifications").insert({
      order_id: input.orderId,
      notification_type: input.type,
      recipient_phone: input.recipient,
      status: "pending",
    });
    if (error) {
      if (error.code === "23505") return { sent: false, alreadySent: false, error: "This SMS is already being processed." };
      throw new Error(`Unable to record SMS notification: ${error.message}`);
    }
  }

  try {
    const messageId = await sendSms({
      to: input.recipient,
      content: input.content,
      idempotencyKey: `${input.orderId}:${input.type}`,
    });
    const { error } = await supabase.from("sms_notifications")
      .update({ status: "sent", provider_message_id: messageId, error_message: null })
      .eq("order_id", input.orderId)
      .eq("notification_type", input.type);
    if (error) throw new Error(`SMS was sent but its delivery record could not be updated: ${error.message}`);
    return { sent: true, alreadySent: false, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "SMS provider request failed.";
    const { error: updateError } = await supabase.from("sms_notifications")
      .update({ status: "failed", error_message: message })
      .eq("order_id", input.orderId)
      .eq("notification_type", input.type);
    if (updateError) console.error("Could not save the SMS failure status.", updateError);
    return { sent: false, alreadySent: false, error: message };
  }
}

export async function sendOutForDeliverySms(input: {
  orderId: string;
  reference: string;
  customerPhone: string;
  smsConsent: boolean;
  vehicleRegistration: string | null;
  driverPhone: string | null;
}) {
  if (!input.smsConsent) return { sent: false, error: "Customer did not consent to SMS updates." };
  if (!input.vehicleRegistration || !input.driverPhone) {
    return { sent: false, error: "Vehicle registration and driver phone are required for the delivery SMS." };
  }
  const driverPhone = normalizeGhanaPhone(input.driverPhone);
  if (!driverPhone) return { sent: false, error: "The saved driver phone number is invalid." };

  const trackingUrl = getOrderTrackingUrl(input.reference);
  return sendOrderNotification({
    orderId: input.orderId,
    type: "customer_out_for_delivery",
    recipient: input.customerPhone,
    content: `Your Micro Product order ${input.reference} is out for delivery. Vehicle: ${input.vehicleRegistration}. Driver: ${formatGhanaPhone(driverPhone)}. Track your order: ${trackingUrl}`,
  });
}
