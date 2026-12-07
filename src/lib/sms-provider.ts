import "server-only";

export async function sendSms(_input: { to: string; content: string }): Promise<string> {
  const provider = process.env.SMS_PROVIDER?.trim();
  if (!provider || provider === "unconfigured") {
    throw new Error("SMS sending is disabled until an SMS provider is selected and configured.");
  }
  throw new Error(`SMS provider "${provider}" does not have an integration configured.`);
}
