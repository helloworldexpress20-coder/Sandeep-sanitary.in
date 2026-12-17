import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getBrands, sqlGet, sqlRun } from "@/lib/db";

const brandSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).default(""),
  isVerified: z.boolean().default(false)
});

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ brands: await getBrands() });
}

export async function POST(request: NextRequest) {
  if (!(await verifyAdmin())) return unauthorized();
  const parsed = brandSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid brand.");
  const exists = await sqlGet("SELECT id FROM brands WHERE name = ?", [parsed.data.name]);
  if (exists) return invalid("This brand already exists.");
  const result = await sqlRun("INSERT INTO brands (name, description, is_verified) VALUES (?, ?, ?)", [parsed.data.name, parsed.data.description, parsed.data.isVerified ? 1 : 0]);
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
}
