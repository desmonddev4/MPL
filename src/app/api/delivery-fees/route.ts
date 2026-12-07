import { NextResponse } from "next/server";
import { buildDeliveryFeeSchedule } from "@/lib/delivery-regions";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Delivery fees are not configured yet." }, { status: 503 });
  }

  const { data, error } = await getSupabaseAdmin()
    .from("delivery_fees")
    .select("region, fee_ghs");
  if (error) {
    console.error("Could not load delivery fees.", error);
    return NextResponse.json({ error: "Delivery fees are temporarily unavailable." }, { status: 503 });
  }

  return NextResponse.json(
    { fees: buildDeliveryFeeSchedule(data ?? []) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
