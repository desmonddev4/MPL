import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isProductImageGallerySchemaError, parseAdminProductInput } from "@/lib/admin-products";

export async function GET() {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const { data, error } = await getSupabaseAdmin().from("products").select("*").order("title");
  if (error) {
    console.error("Could not load admin products.", error);
    return NextResponse.json({ error: "Products could not be loaded." }, { status: 500 });
  }
  return NextResponse.json({ products: data });
}

export async function POST(request: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Product details must be valid JSON." }, { status: 400 });
  }
  const input = parseAdminProductInput(payload);
  if (!input) return NextResponse.json({ error: "Check the product fields and try again." }, { status: 400 });

  const id = input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  if (!id) return NextResponse.json({ error: "Product name must contain letters or numbers." }, { status: 400 });
  const { data, error } = await getSupabaseAdmin().from("products").insert({
    id,
    slug: id,
    ...input,
  }).select("*").single();
  if (error) {
    const gallerySchemaMissing = isProductImageGallerySchemaError(error);
    const message = error.code === "23505"
      ? "A product with that name already exists."
      : gallerySchemaMissing
        ? "Product image uploads are not configured. Apply the product image gallery migration in Supabase, then try again."
        : "Product could not be created.";
    console.error("Could not create product.", error);
    const status = error.code === "23505" ? 409 : gallerySchemaMissing ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/shop/${id}`);
  return NextResponse.json({ product: data }, { status: 201 });
}
