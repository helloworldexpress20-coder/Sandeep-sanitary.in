import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getCategoryBySlug, sqlGet, sqlRun } from "@/lib/db";
import { createCategoryPlaceholder } from "@/lib/catalog-placeholders";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  nameHi: z.string().trim().max(100).default(""),
  description: z.string().trim().max(800).default(""),
  descriptionHi: z.string().trim().max(800).default(""),
  image: z.string().trim().max(500).default(""),
  parentId: z.number().int().positive().nullable().default(null),
  sortOrder: z.number().int().min(0).default(0),
  isSample: z.boolean().default(true)
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const categoryId = Number(id);
  const current = await sqlGet<{ id: number; slug: string }>("SELECT id, slug FROM categories WHERE id = ?", [categoryId]);
  if (!current) return invalid("Category not found.");
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid category.");
  const data = parsed.data;
  if (data.parentId === categoryId) return invalid("A category cannot be its own parent.");
  const slug = data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const duplicate = await sqlGet("SELECT id FROM categories WHERE slug = ? AND id != ?", [slug, categoryId]);
  if (duplicate) return invalid("A category with this name already exists.");
  const image = data.image.trim() || createCategoryPlaceholder(slug, data.name);
  if (image && await sqlGet("SELECT id FROM categories WHERE image = ? AND id != ? LIMIT 1", [image, categoryId])) {
    return invalid("Each category needs its own image. Upload a separate category image.");
  }
  await sqlRun(`
    UPDATE categories SET slug = ?, name = ?, name_hi = ?, description = ?, description_hi = ?, image = ?, parent_id = ?, sort_order = ?, is_sample = ?
    WHERE id = ?
  `, [slug, data.name, data.nameHi, data.description, data.descriptionHi, image, data.parentId, data.sortOrder, data.isSample ? 1 : 0, categoryId]);
  return NextResponse.json({ ok: true, category: await getCategoryBySlug(slug) });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const productCount = await sqlGet("SELECT COUNT(*) AS count FROM products WHERE category_id = ?", [Number(id)]) as { count: number };
  const childCount = await sqlGet("SELECT COUNT(*) AS count FROM categories WHERE parent_id = ?", [Number(id)]) as { count: number };
  if (productCount.count || childCount.count) return invalid("Move or delete products and subcategories first.");
  const result = await sqlRun("DELETE FROM categories WHERE id = ?", [Number(id)]);
  if (!result.changes) return invalid("Category not found.");
  return NextResponse.json({ ok: true });
}
