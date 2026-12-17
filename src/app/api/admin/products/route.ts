import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getProducts, insertProductRecord, sqlGet } from "@/lib/db";
import { createProductPlaceholder } from "@/lib/catalog-placeholders";

const imageSchema = z.object({
  url: z.string().trim().min(1).max(500),
  alt: z.string().trim().max(160).default("")
});

const productSchema = z.object({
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
  images: z.array(imageSchema).max(12).default([])
});

async function uniqueSlug(name: string, currentId?: number) {
  const base = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "product";
  let candidate = base;
  let suffix = 2;
  while (true) {
    const row = await sqlGet("SELECT id FROM products WHERE slug = ? AND id != ?", [candidate, currentId ?? -1]);
    if (!row) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

async function validateUniqueImages(images: Array<{ url: string; alt: string }>, currentId?: number) {
  const urls = images.map((image) => image.url.trim());
  if (new Set(urls).size !== urls.length) return "Each product image must use a different image file.";
  for (const url of urls) {
    const otherProduct = await sqlGet("SELECT product_id FROM product_images WHERE url = ? AND product_id != ? LIMIT 1", [url, currentId ?? -1]);
    if (otherProduct) return "This image is already assigned to another product. Upload a separate product image.";
  }
  return null;
}

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ products: await getProducts({ limit: 500 }) });
}

export async function POST(request: NextRequest) {
  if (!(await verifyAdmin())) return unauthorized();
  const parsed = productSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid product.");
  const data = parsed.data;
  const category = await sqlGet("SELECT id FROM categories WHERE id = ?", [data.categoryId]);
  if (!category) return invalid("Choose a valid category.");
  const slug = await uniqueSlug(data.name);
  const images = data.images.length ? data.images : [{
    url: createProductPlaceholder(slug, data.name),
    alt: `${data.name} product photo placeholder`
  }];
  const imageError = await validateUniqueImages(images);
  if (imageError) return invalid(imageError);
  const productId = await insertProductRecord({
    slug,
    ...data,
    images
  });
  return NextResponse.json({ ok: true, id: productId, slug }, { status: 201 });
}
