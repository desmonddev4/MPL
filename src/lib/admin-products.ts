export type AdminProductInput = {
  title: string;
  category: string;
  description: string;
  details: string;
  image_url: string;
  image_alt: string;
  price_ghs: number;
  active: boolean;
  price_confirmed: boolean;
};

export function parseAdminProductInput(value: unknown): AdminProductInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.title !== "string" || typeof record.category !== "string" ||
    typeof record.description !== "string" || typeof record.details !== "string" ||
    typeof record.imageUrl !== "string" || typeof record.imageAlt !== "string" ||
    typeof record.price !== "number" || !Number.isFinite(record.price) || record.price <= 0 ||
    typeof record.active !== "boolean" || typeof record.priceConfirmed !== "boolean") {
    return null;
  }

  const fields: AdminProductInput = {
    title: record.title.trim(),
    category: record.category.trim(),
    description: record.description.trim(),
    details: record.details.trim(),
    image_url: record.imageUrl.trim(),
    image_alt: record.imageAlt.trim(),
    price_ghs: Number(record.price.toFixed(2)),
    active: record.active,
    price_confirmed: record.priceConfirmed,
  };
  if (!fields.title || fields.title.length > 120 || !fields.category || fields.category.length > 80 ||
    fields.description.length > 1000 || fields.details.length > 4000 || fields.image_url.length > 1000 ||
    fields.image_alt.length > 240 || fields.price_ghs <= 0 || !fields.image_url ||
    (fields.image_url && !fields.image_url.startsWith("/") && !/^https:\/\//i.test(fields.image_url)) ||
    fields.image_url.startsWith("//")) return null;
  return fields;
}
