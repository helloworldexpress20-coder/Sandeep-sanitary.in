import { NextRequest, NextResponse } from "next/server";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { sqlRun } from "@/lib/db";

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const result = await sqlRun("DELETE FROM gallery_items WHERE id = ?", [Number(id)]);
  if (!result.changes) return invalid("Gallery item not found.");
  return NextResponse.json({ ok: true });
}
