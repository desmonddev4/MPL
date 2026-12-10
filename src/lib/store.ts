import "server-only";

import { cache } from "react";
import type { Product } from "@/lib/content";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

export type ProductRecord = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  details: string;
  price_ghs: number;
  image_url: string;
  image_urls: string[] | null;
  image_alt: string;
  price_confirmed: boolean;
  active: boolean;
  created_at?: string;
};

export function mapProduct(row: ProductRecord): Product {
  const images = row.image_urls?.filter(Boolean) ?? [];
  return {
    id: row.id,
    image: row.image_url,
    images: images.length > 0 ? images : [row.image_url],
    imageAlt: row.image_alt,
    category: row.category,
    title: row.title,
    text: row.description,
    details: row.details,
    priceGhs: Number(row.price_ghs),
    priceConfirmed: row.price_confirmed,
  };
}

export async function getStoreProducts(options: { includeInactive?: boolean } = {}): Promise<Product[]> {
  if (!isSupabaseConfigured()) return [];
  let query = getSupabaseAdmin().from("products").select("*").order("title");
  if (!options.includeInactive) query = query.eq("active", true);
  const { data, error } = await query;
  if (error) throw new Error(`Unable to load products: ${error.message}`);
  return (data as ProductRecord[]).map(mapProduct);
}

export async function getLatestStoreProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(6);
  if (error) throw new Error(`Unable to load homepage products: ${error.message}`);
  return (data as ProductRecord[]).map(mapProduct);
}

export async function getProductRecord(id: string) {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("active", true)
    .maybeSingle();
  if (error) throw new Error(`Unable to load product: ${error.message}`);
  return data as ProductRecord | null;
}

export const getStoreProduct = cache(async (id: string): Promise<Product | null> => {
  const record = await getProductRecord(id);
  return record ? mapProduct(record) : null;
});
