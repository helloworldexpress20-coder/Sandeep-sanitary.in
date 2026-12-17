import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export async function verifyAdmin() {
  try {
    return await requireAdmin();
  } catch {
    return null;
  }
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function invalid(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
