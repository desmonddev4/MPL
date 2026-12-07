import { NextResponse } from "next/server";
import { buildDeliveryFeeSchedule, GHANA_REGIONS, type GhanaRegion } from "@/lib/delivery-regions";
import { isRecord } from "@/lib/order-utils";
import { getAdminUser } from "@/lib/supabase/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET() {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Delivery fee settings are not configured." }, { status: 503 });
  }

  const { data, error } = await getSupabaseAdmin()
    .from("delivery_fees")
    .select("region, fee_ghs");
  if (error) {
    console.error("Could not load admin delivery fees.", error);
    return NextResponse.json({ error: "Delivery fees could not be loaded." }, { status: 500 });
  }

  return NextResponse.json(
    { fees: buildDeliveryFeeSchedule(data ?? []) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PUT(request: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Delivery fee settings are not configured." }, { status: 503 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Delivery fees must be valid JSON." }, { status: 400 });
  }
  if (!isRecord(payload) || !Array.isArray(payload.fees) ||
    payload.fees.length < 1 || payload.fees.length > GHANA_REGIONS.length) {
    return NextResponse.json({ error: "Provide one or more valid region fees." }, { status: 400 });
  }

  const feeByRegion = new Map<GhanaRegion, number | null>();
  for (const entry of payload.fees) {
    if (!isRecord(entry) || typeof entry.region !== "string") {
      return NextResponse.json({ error: "Each delivery fee needs a valid Ghana region." }, { status: 400 });
    }

    const region = GHANA_REGIONS.find((item) => item === entry.region);
    if (!region) return NextResponse.json({ error: "Choose a valid Ghana region." }, { status: 400 });
    if (feeByRegion.has(region)) {
      return NextResponse.json({ error: "Each Ghana region must appear only once." }, { status: 400 });
    }

    if (entry.feeGhs !== null &&
      (typeof entry.feeGhs !== "number" || !Number.isFinite(entry.feeGhs) || entry.feeGhs < 0)) {
      return NextResponse.json({ error: "Delivery fees must be non-negative amounts or left blank." }, { status: 400 });
    }
    if (typeof entry.feeGhs === "number") {
      const cents = Math.round(entry.feeGhs * 100);
      if (!Number.isSafeInteger(cents) || Math.abs(entry.feeGhs * 100 - cents) > 0.000001) {
        return NextResponse.json({ error: "Delivery fees must have up to two decimal places." }, { status: 400 });
      }
      feeByRegion.set(region, cents / 100);
    } else {
      feeByRegion.set(region, null);
    }
  }

  const rows = [...feeByRegion].map(([region, feeGhs]) => ({
    region,
    fee_ghs: feeGhs,
  }));
  const { error } = await getSupabaseAdmin()
    .from("delivery_fees")
    .upsert(rows, { onConflict: "region" });
  if (error) {
    console.error("Could not save admin delivery fees.", error);
    return NextResponse.json({ error: "Delivery fees could not be saved." }, { status: 500 });
  }

  return NextResponse.json({
    saved: true,
    fees: buildDeliveryFeeSchedule(rows),
  });
}
