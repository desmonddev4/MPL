import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { isRecord } from "@/lib/order-utils";

const PAYSTACK_API_URL = "https://api.paystack.co";

function getSecretKey() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secretKey) throw new Error("Paystack secret key is not configured.");
  return secretKey;
}

function getSiteOrigin() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configuredUrl) throw new Error("NEXT_PUBLIC_SITE_URL must be configured for Paystack checkout.");

  const siteUrl = new URL(configuredUrl);
  if ((siteUrl.protocol !== "http:" && siteUrl.protocol !== "https:") || siteUrl.username || siteUrl.password) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid HTTP or HTTPS origin.");
  }
  if (process.env.NODE_ENV === "production" && siteUrl.protocol !== "https:") {
    throw new Error("Production checkout requires NEXT_PUBLIC_SITE_URL to use HTTPS.");
  }
  return siteUrl.origin;
}

export async function initiatePaystackCheckout(input: {
  reference: string;
  amountGhs: number;
  email: string;
  customerName: string;
  customerPhone: string;
  directPurchase: boolean;
}) {
  const amountPesewas = Math.round(input.amountGhs * 100);
  if (!Number.isSafeInteger(amountPesewas) || amountPesewas <= 0) {
    throw new Error("The checkout amount is outside Paystack's supported range.");
  }

  const siteOrigin = getSiteOrigin();
  const callbackUrl = new URL("/api/payments/paystack/callback", siteOrigin);
  callbackUrl.searchParams.set("reference", input.reference);
  if (input.directPurchase) callbackUrl.searchParams.set("directPurchase", "1");

  const response = await fetch(`${PAYSTACK_API_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: amountPesewas,
      currency: "GHS",
      reference: input.reference,
      callback_url: callbackUrl.toString(),
      metadata: {
        order_reference: input.reference,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
      },
    }),
    cache: "no-store",
  });

  const payload: unknown = await response.json();
  if (!response.ok || !isRecord(payload) || payload.status !== true || !isRecord(payload.data)) {
    throw new Error("Paystack could not initialize checkout. Check the Paystack secret key and account configuration.");
  }

  const { authorization_url: authorizationUrl, access_code: accessCode, reference } = payload.data;
  if (typeof authorizationUrl !== "string" || typeof accessCode !== "string" || reference !== input.reference) {
    throw new Error("Paystack returned an incomplete or mismatched checkout response.");
  }

  const checkoutUrl = new URL(authorizationUrl);
  if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.paystack.com") {
    throw new Error("Paystack returned an untrusted checkout URL.");
  }

  return { checkoutUrl: checkoutUrl.toString(), accessCode };
}

export type PaystackPaymentStatus = {
  status: string;
  reference: string;
  amountPesewas: number;
  currency: string;
  transactionId: string | null;
};

export async function getPaystackPaymentStatus(reference: string): Promise<PaystackPaymentStatus> {
  const response = await fetch(`${PAYSTACK_API_URL}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const payload: unknown = await response.json();
  if (!response.ok || !isRecord(payload) || payload.status !== true || !isRecord(payload.data)) {
    throw new Error(`Paystack transaction verification returned HTTP ${response.status}.`);
  }

  const data = payload.data;
  if (data.reference !== reference || typeof data.status !== "string" ||
    typeof data.amount !== "number" || !Number.isSafeInteger(data.amount) ||
    typeof data.currency !== "string") {
    throw new Error("Paystack returned an incomplete or mismatched transaction status.");
  }
  const transactionId = typeof data.id === "string" || typeof data.id === "number" ? String(data.id) : null;

  return {
    status: data.status,
    reference,
    amountPesewas: data.amount,
    currency: data.currency,
    transactionId,
  };
}

export function verifyPaystackWebhookSignature(rawBody: string, signature: string, secretKey: string) {
  if (!/^[\da-f]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secretKey).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}
