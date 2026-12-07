import "server-only";

import { cookies } from "next/headers";

export const ADMIN_PREVIEW_COOKIE = "admin_preview";

export function isAdminPreviewEnabled() {
  return process.env.NODE_ENV === "development";
}

export async function isAdminPreviewSession() {
  if (!isAdminPreviewEnabled()) return false;
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_PREVIEW_COOKIE)?.value === "enabled";
}

export async function startAdminPreviewSession() {
  if (!isAdminPreviewEnabled()) return false;
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_PREVIEW_COOKIE, "enabled", {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60,
  });
  return true;
}

export async function clearAdminPreviewSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_PREVIEW_COOKIE);
}
