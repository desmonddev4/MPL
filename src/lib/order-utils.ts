export function normalizeGhanaPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (/^0\d{9}$/.test(digits)) return `233${digits.slice(1)}`;
  if (/^233\d{9}$/.test(digits)) return digits;
  return null;
}

export function formatGhanaPhone(value: string) {
  const phone = normalizeGhanaPhone(value);
  if (!phone) return value;
  const nationalNumber = phone.slice(3);
  return `+233 ${nationalNumber.slice(0, 2)} ${nationalNumber.slice(2, 5)} ${nationalNumber.slice(5)}`;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeOrderReference(value: string) {
  const reference = value.trim();
  return /^[A-Za-z]{5}$/.test(reference) ? reference.toUpperCase() : reference;
}

export function validOrderReference(value: string) {
  return /^[A-Z]{5}$/.test(value) || (value.length <= 32 && /^MPL[A-Za-z0-9]+$/.test(value));
}

