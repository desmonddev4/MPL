import { NextResponse } from "next/server";
import { startAdminPreviewSession, isAdminPreviewEnabled } from "@/lib/admin-preview";

export async function POST() {
  if (!isAdminPreviewEnabled()) {
    return NextResponse.json({ error: "Preview sign-in is only available in development." }, { status: 404 });
  }

  await startAdminPreviewSession();
  return NextResponse.json({ preview: true });
}
