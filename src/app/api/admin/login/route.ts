import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { isRecord } from "@/lib/order-utils";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }
  if (!isRecord(payload) || typeof payload.email !== "string" ||
    typeof payload.password !== "string" || payload.password.length < 1 || payload.password.length > 200) {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || payload.email.trim().toLowerCase() !== adminEmail) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  try {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.email.trim(),
      password: payload.password,
    });
    if (error || data.user?.email?.toLowerCase() !== adminEmail) {
      if (data.session) await supabase.auth.signOut();
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    return NextResponse.json({ signedIn: true });
  } catch (error) {
    console.error("Admin sign-in failed.", error);
    return NextResponse.json({ error: "Admin sign-in is not configured." }, { status: 503 });
  }
}
