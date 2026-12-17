import { NextResponse } from "next/server";
import { unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getCustomers } from "@/lib/db";

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ customers: await getCustomers() });
}
