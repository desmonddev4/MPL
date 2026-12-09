import "server-only";

import { isRecord } from "@/lib/order-utils";

type SendSmsInput = {
  to: string;
  content: string;
  idempotencyKey: string;
};

const SASUSYNC_URL = "https://sms.sasusync.com";

export async function sendSms({ to, content, idempotencyKey }: SendSmsInput): Promise<string> {
  const configuredProvider = process.env.SMS_PROVIDER?.trim().toLowerCase();
  const apiKey = process.env.SASUSYNC_API_KEY?.trim();
  const provider = configuredProvider && configuredProvider !== "unconfigured"
    ? configuredProvider
    : apiKey ? "sasusync" : configuredProvider;
  if (!provider || provider === "unconfigured") {
    throw new Error("SMS sending is disabled until an SMS provider is selected and configured.");
  }
  if (provider !== "sasusync") {
    throw new Error(`SMS provider "${provider}" does not have an integration configured.`);
  }

  const sender = process.env.SASUSYNC_SENDER_ID?.trim();
  const mode = process.env.SASUSYNC_MODE?.trim().toLowerCase() || "sandbox";
  if (!apiKey) throw new Error("SASUSYNC_API_KEY is required to send SMS.");
  if (!sender || sender.length > 11) {
    throw new Error("SASUSYNC_SENDER_ID must be set to an approved sender ID of up to 11 characters.");
  }
  if (mode !== "sandbox" && mode !== "live") {
    throw new Error('SASUSYNC_MODE must be either "sandbox" or "live".');
  }

  const recipient = to.replace(/\D/g, "");
  if (!recipient) throw new Error("A valid SMS recipient number is required.");
  if (!content.trim() || Array.from(content).length > 650) {
    throw new Error("SMS content must contain 1 to 650 characters.");
  }
  if (!idempotencyKey || idempotencyKey.length > 255) {
    throw new Error("A valid SMS idempotency key of up to 255 characters is required.");
  }

  const endpoint = mode === "sandbox" ? "/smssandbox/v1/send" : "/api/v1/send";
  const response = await fetch(`${SASUSYNC_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ sender, recipients: [recipient], message: content }),
    signal: AbortSignal.timeout(30_000),
  });

  const responseText = await response.text();
  let result: unknown;
  try {
    result = JSON.parse(responseText);
  } catch {
    if (!response.ok) throw new Error(`SasuSync rejected the SMS request (HTTP ${response.status}).`);
    throw new Error("SasuSync returned an invalid response.");
  }

  if (!response.ok) {
    const detail = isRecord(result) && typeof result.detail === "string" ? result.detail : "";
    throw new Error(detail || `SasuSync rejected the SMS request (HTTP ${response.status}).`);
  }
  if (!isRecord(result) || result.success !== true || !isRecord(result.data)) {
    throw new Error("SasuSync did not confirm the SMS request.");
  }

  const taskId = result.data.task_id ?? result.data.job_id;
  if (typeof taskId !== "string" && typeof taskId !== "number") {
    throw new Error("SasuSync accepted the SMS request without returning a task ID.");
  }
  return String(taskId);
}
