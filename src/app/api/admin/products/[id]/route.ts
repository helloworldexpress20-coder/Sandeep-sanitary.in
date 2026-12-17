import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getProductBySlug, sqlGet, sqlRun, updateProductRecord } from "@/lib/db";
import { createProductPlaceholder } from "@/lib/catalog-placeholders";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  nameHi: z.string().trim().max(160).default(""),
  brand: z.string().trim().max(120).default(""),
  model: z.string().trim().max(120).default(""),
  categoryId: z.number().int().positive(),
  description: z.string().trim().max(2000).default(""),
  descriptionHi: z.string().trim().max(2000).default(""),
  specifications: z.record(z.string().max(80), z.string().max(300)).default({}),
  sizes: z.array(z.string().trim().max(80)).max(30).default([]),
  colors: z.array(z.string().trim().max(80)).max(30).default([]),
  price: z.number().nonnegative().nullable().default(null),
  discountedPrice: z.number().nonnegative().nullable().default(null),
  stockStatus: z.enum(["available", "out_of_stock", "enquire", "discontinued"]).default("enquire"),
  featured: z.boolean().default(false),
  isSample: z.boolean().default(true),
  images: z.array(z.object({ url: z.string().trim().min(1).max(500), alt: z.string().trim().max(160).default("") })).max(12).default([])
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const productId = Number(id);
  const current = await sqlGet<{ id: number; slug: string; name: string }>("SELECT id, slug, name FROM products WHERE id = ?", [productId]);
  if (!current) return invalid("Product not found.");
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid product.");
  const data = parsed.data;
  const category = await sqlGet("SELECT id FROM categories WHERE id = ?", [data.categoryId]);
  if (!category) return invalid("Choose a valid category.");
  const images = data.images.length ? data.images : [{
    url: createProductPlaceholder(current.slug, data.name),
    alt: `${data.name} product photo placeholder`
  }];
  const imageUrls = images.map((image) => image.url.trim());
  if (new Set(imageUrls).size !== imageUrls.length) return invalid("Each product image must use a different image file.");
  for (const url of imageUrls) {
    const otherProduct = await sqlGet("SELECT product_id FROM product_images WHERE url = ? AND product_id != ? LIMIT 1", [url, productId]);
    if (otherProduct) return invalid("This image is already assigned to another product. Upload a separate product image.");
  }

  let slug = current.slug;
  if (data.name !== current.name) {
    const base = data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "product";
    slug = base;
    let suffix = 2;
    while (await sqlGet("SELECT id FROM products WHERE slug = ? AND id != ?", [slug, productId])) slug = `${base}-${suffix++}`;
  }

  await updateProductRecord(productId, { slug, ...data, images });
  return NextResponse.json({ ok: true, product: await getProductBySlug(slug) });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const result = await sqlRun("DELETE FROM products WHERE id = ?", [Number(id)]);
  if (!result.changes) return invalid("Product not found.");
  return NextResponse.json({ ok: true });
}
