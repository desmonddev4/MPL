import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { watermarkProductImage } from "@/lib/product-image-watermark";

export const runtime = "nodejs";

const supportedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 5_500_000) return NextResponse.json({ error: "Image must be 5 MB or smaller." }, { status: 413 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "A valid image file is required." }, { status: 400 });
  }
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0 || file.size > 5_000_000 || !supportedImageTypes.has(file.type)) {
    return NextResponse.json({ error: "Choose a JPG, PNG, or WebP image up to 5 MB." }, { status: 400 });
  }

  let logo: Buffer;
  try {
    logo = await readFile(join(process.cwd(), "public", "logo.jpeg"));
  } catch (error) {
    console.error("Could not load the product watermark logo.", error);
    return NextResponse.json({ error: "Product image watermark is unavailable." }, { status: 500 });
  }

  let watermarkedImage: Buffer;
  try {
    watermarkedImage = await watermarkProductImage(Buffer.from(await file.arrayBuffer()), logo);
  } catch (error) {
    console.error("Could not process product image with the brand watermark.", error);
    return NextResponse.json({ error: "Image could not be processed. Choose a valid JPG, PNG, or WebP image." }, { status: 400 });
  }

  const path = `${randomUUID()}.webp`;
  const { error } = await getSupabaseAdmin().storage.from("product-images").upload(path, watermarkedImage, {
    contentType: "image/webp",
    upsert: false,
  });
  if (error) {
    console.error("Could not upload product image.", error);
    return NextResponse.json({ error: "Image could not be uploaded." }, { status: 500 });
  }
  const { data } = getSupabaseAdmin().storage.from("product-images").getPublicUrl(path);
  return NextResponse.json({ imageUrl: data.publicUrl });
}
