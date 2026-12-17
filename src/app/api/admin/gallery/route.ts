import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getGalleryItems, sqlRun } from "@/lib/db";

const gallerySchema = z.object({
  category: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(140),
  caption: z.string().trim().max(400).default(""),
  imageUrl: z.string().trim().min(1).max(500),
  sortOrder: z.number().int().min(0).default(0),
  isSample: z.boolean().default(false)
});

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ items: await getGalleryItems() });
}

export async function POST(request: NextRequest) {
  if (!(await verifyAdmin())) return unauthorized();
  const parsed = gallerySchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid gallery item.");
  const data = parsed.data;
  const result = await sqlRun(
    "INSERT INTO gallery_items (category, title, caption, image_url, sort_order, is_sample) VALUES (?, ?, ?, ?, ?, ?)",
    [data.category, data.title, data.caption, data.imageUrl, data.sortOrder, data.isSample ? 1 : 0]
  );
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
}
