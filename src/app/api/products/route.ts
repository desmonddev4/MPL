import { NextResponse } from "next/server";
import { getStoreProducts } from "@/lib/store";

export async function GET() {
  try {
    return NextResponse.json({ products: await getStoreProducts() });
  } catch (error) {
    console.error("Could not load products.", error);
    return NextResponse.json({ error: "Products are temporarily unavailable." }, { status: 503 });
  }
}
