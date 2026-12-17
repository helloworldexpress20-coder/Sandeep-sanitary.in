import { NextResponse } from "next/server";
import { unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getEnquiries } from "@/lib/db";

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ enquiries: await getEnquiries() });
}
