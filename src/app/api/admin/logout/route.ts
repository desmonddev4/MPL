import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { clearAdminPreviewSession, isAdminPreviewSession } from "@/lib/admin-preview";

export async function POST() {
  if (await isAdminPreviewSession()) {
    await clearAdminPreviewSession();
    return NextResponse.json({ signedOut: true });
  }

  try {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
    return NextResponse.json({ signedOut: true });
  } catch (error) {
    console.error("Admin sign-out failed.", error);
    return NextResponse.json({ error: "Could not end the admin session." }, { status: 500 });
  }
}
