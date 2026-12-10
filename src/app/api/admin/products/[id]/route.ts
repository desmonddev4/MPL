import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isProductImageGallerySchemaError, parseAdminProductInput } from "@/lib/admin-products";

type Props = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const { id } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(id)) return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Product details must be valid JSON." }, { status: 400 });
  }
  const input = parseAdminProductInput(payload);
  if (!input) return NextResponse.json({ error: "Check the product fields and try again." }, { status: 400 });

  const { data, error } = await getSupabaseAdmin().from("products")
    .update(input).eq("id", id).select("*").maybeSingle();
  if (error) {
    console.error("Could not update product.", error);
    const gallerySchemaMissing = isProductImageGallerySchemaError(error);
    const message = gallerySchemaMissing
      ? "Product image uploads are not configured. Apply the product image gallery migration in Supabase, then try again."
      : "Product could not be updated.";
    return NextResponse.json({ error: message }, { status: gallerySchemaMissing ? 503 : 500 });
  }
  if (!data) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/shop/${id}`);
  return NextResponse.json({ product: data });
}

export async function DELETE(_request: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const { id } = await params;
  if (!/^[a-z0-9-]{1,80}$/.test(id)) return NextResponse.json({ error: "Invalid product id." }, { status: 400 });

  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete product.", error);
    const message = error.code === "23503"
      ? "Product could not be deleted because it is referenced by other records."
      : "Product could not be deleted.";
    return NextResponse.json({ error: message }, { status: error.code === "23503" ? 409 : 500 });
  }
  if (!data) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/shop/${id}`);
  return NextResponse.json({ deleted: true });
}
