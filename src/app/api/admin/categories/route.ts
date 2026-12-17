import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getCategories, sqlGet, sqlRun } from "@/lib/db";
import { createCategoryPlaceholder } from "@/lib/catalog-placeholders";

const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  nameHi: z.string().trim().max(100).default(""),
  description: z.string().trim().max(800).default(""),
  descriptionHi: z.string().trim().max(800).default(""),
  image: z.string().trim().max(500).default(""),
  parentId: z.number().int().positive().nullable().default(null),
  sortOrder: z.number().int().min(0).default(0),
  isSample: z.boolean().default(true)
});

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ categories: await getCategories() });
}

export async function POST(request: NextRequest) {
  if (!(await verifyAdmin())) return unauthorized();
  const parsed = categorySchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid category.");
  const data = parsed.data;
  const slug = data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const exists = await sqlGet("SELECT id FROM categories WHERE slug = ?", [slug]);
  if (exists) return invalid("A category with this name already exists.");
  const image = data.image.trim() || createCategoryPlaceholder(slug, data.name);
  if (image && await sqlGet("SELECT id FROM categories WHERE image = ? LIMIT 1", [image])) {
    return invalid("Each category needs its own image. Upload a separate category image.");
  }
  const result = await sqlRun(
    "INSERT INTO categories (slug, name, name_hi, description, description_hi, image, parent_id, sort_order, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [slug, data.name, data.nameHi, data.description, data.descriptionHi, image, data.parentId, data.sortOrder, data.isSample ? 1 : 0]
  );
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid), slug }, { status: 201 });
}
