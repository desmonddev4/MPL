import "server-only";

import { sendOrderNotification } from "@/lib/notifications";
import { normalizeGhanaPhone } from "@/lib/order-utils";
import { getOrderTrackingUrl } from "@/lib/order-tracking";
import { getPaystackPaymentStatus } from "@/lib/paystack";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type OrderPaymentRecord = {
  id: string;
  reference: string;
  total_ghs: number;
  customer_name: string;
  customer_phone: string;
  sms_consent: boolean;
  status: string;
  payment_status: string;
  created_at: string;
  last_payment_check_at: string | null;
};

export async function getOrderByReference(reference: string) {
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .select("id, reference, total_ghs, customer_name, customer_phone, sms_consent, status, payment_status, created_at, last_payment_check_at")
    .eq("reference", reference)
    .maybeSingle();
  if (error) throw new Error(`Unable to retrieve order: ${error.message}`);
  return data as OrderPaymentRecord | null;
}

export async function reconcileOrderPayment(order: OrderPaymentRecord) {
  const payment = await getPaystackPaymentStatus(order.reference);
  const amountPesewas = Math.round(Number(order.total_ghs) * 100);
  if (payment.status === "success" &&
    (payment.amountPesewas !== amountPesewas || payment.currency !== "GHS")) {
    throw new Error("Paystack payment amount or currency does not match the saved order total.");
  }

  if (payment.status === "success" && order.payment_status !== "refunded") {
    const nextStatus = ["pending_payment", "payment_failed"].includes(order.status) ? "paid" : order.status;
    const { error } = await getSupabaseAdmin().from("orders")
      .update({
        payment_status: "paid",
        status: nextStatus,
        payment_transaction_id: payment.transactionId,
      })
      .eq("id", order.id)
      .neq("payment_status", "refunded");
    if (error) throw new Error(`Unable to mark the order paid: ${error.message}`);

    const ownerPhoneSetting = process.env.ORDER_NOTIFICATION_PHONE;
    const ownerPhone = ownerPhoneSetting ? normalizeGhanaPhone(ownerPhoneSetting) : null;
    if (ownerPhone) {
      try {
        const notification = await sendOrderNotification({
          orderId: order.id,
          type: "owner_order",
          recipient: ownerPhone,
          content: `Paid store order ${order.reference}: ${order.customer_name}, GH₵${Number(order.total_ghs).toFixed(2)}. Payment confirmed.`,
        });
        if (notification.error) {
          console.error(`Owner payment SMS was not sent for ${order.reference}.`, notification.error);
        }
      } catch (error) {
        console.error(`Could not record owner payment SMS for ${order.reference}.`, error);
      }
    } else {
      console.error("Owner payment SMS was not sent: ORDER_NOTIFICATION_PHONE is missing or invalid.");
    }

    if (order.sms_consent) {
      try {
        const trackingUrl = getOrderTrackingUrl(order.reference);
        const notification = await sendOrderNotification({
          orderId: order.id,
          type: "customer_order_confirmed",
          recipient: order.customer_phone,
          content: `Payment received. Your Micro Product order ${order.reference} is confirmed for GH₵${Number(order.total_ghs).toFixed(2)}. Track your order: ${trackingUrl}`,
        });
        if (notification.error) {
          console.error(`Customer confirmation SMS was not sent for ${order.reference}.`, notification.error);
        }
      } catch (error) {
        console.error(`Could not record customer confirmation SMS for ${order.reference}.`, error);
      }
    }
  } else if (payment.status === "reversed" && order.payment_status === "paid") {
    const { error } = await getSupabaseAdmin().from("orders")
      .update({ payment_status: "refunded" })
      .eq("id", order.id)
      .eq("payment_status", "paid");
    if (error) throw new Error(`Unable to record the refund: ${error.message}`);
  } else if (["failed", "abandoned"].includes(payment.status) && order.payment_status === "pending") {
    const { error } = await getSupabaseAdmin().from("orders")
      .update({ payment_status: "failed", status: "payment_failed" })
      .eq("id", order.id)
      .eq("payment_status", "pending");
    if (error) throw new Error(`Unable to record the failed payment: ${error.message}`);
  }
  return payment.status;
}
