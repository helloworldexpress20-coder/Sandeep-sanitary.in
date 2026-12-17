import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getEnquiries, sqlGet, sqlRun } from "@/lib/db";

const patchSchema = z.object({ status: z.enum(["new", "contacted", "closed"]) });

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const enquiryId = Number(id);
  const exists = await sqlGet("SELECT id FROM enquiries WHERE id = ?", [enquiryId]);
  if (!exists) return invalid("Enquiry not found.");
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) return invalid("Invalid enquiry status.");
  await sqlRun("UPDATE enquiries SET status = ? WHERE id = ?", [parsed.data.status, enquiryId]);
  return NextResponse.json({ ok: true, enquiry: (await getEnquiries()).find((enquiry) => enquiry.id === enquiryId) });
}
