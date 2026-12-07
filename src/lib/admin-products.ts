export type AdminProductInput = {
  title: string;
  category: string;
  description: string;
  details: string;
  image_url: string;
  image_urls: string[];
  image_alt: string;
  price_ghs: number;
  active: boolean;
  price_confirmed: boolean;
};

export function isProductImageGallerySchemaError(error: { code?: string; message?: string }) {
  return (error.code === "PGRST204" || error.code === "42703") && /image_urls/i.test(error.message ?? "");
}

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

  let imageUrls = [record.imageUrl.trim()];
  if (record.imageUrls !== undefined) {
    if (!Array.isArray(record.imageUrls) ||
      !record.imageUrls.every((url: unknown): url is string => typeof url === "string")) return null;
    imageUrls = record.imageUrls.map((url: string) => url.trim());
    if (imageUrls[0] !== record.imageUrl.trim()) return null;
  }
  const fields: AdminProductInput = {
    title: record.title.trim(),
    category: record.category.trim(),
    description: record.description.trim(),
    details: record.details.trim(),
    image_url: imageUrls[0] ?? "",
    image_urls: imageUrls,
    image_alt: record.imageAlt.trim(),
    price_ghs: Number(record.price.toFixed(2)),
    active: record.active,
    price_confirmed: record.priceConfirmed,
  };
  if (!fields.title || fields.title.length > 120 || !fields.category || fields.category.length > 80 ||
    fields.description.length > 1000 || fields.details.length > 4000 ||
    fields.image_urls.length < 1 || fields.image_urls.length > 4 ||
    fields.image_urls.some((url) => url.length > 1000 ||
      (!url.startsWith("/") && !/^https:\/\//i.test(url)) || url.startsWith("//")) ||
    fields.image_alt.length > 240 || fields.price_ghs <= 0 || !fields.image_url) return null;
  return fields;
}
