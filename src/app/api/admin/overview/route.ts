import { NextResponse } from "next/server";
import { getDashboardStats } from "@/lib/db";
import { unauthorized, verifyAdmin } from "@/lib/admin-api";
import { isOwnerEmailConfigured } from "@/lib/email";

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  const stats = await getDashboardStats();
  return NextResponse.json({
    ...stats,
    analytics: "not_configured",
    emailNotifications: isOwnerEmailConfigured() ? "configured" : "not_configured"
  });
}
