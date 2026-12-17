import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getProjects, sqlGet, sqlRun } from "@/lib/db";

const projectSchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(100),
  location: z.string().trim().max(140).default(""),
  description: z.string().trim().max(1400).default(""),
  imageUrl: z.string().trim().max(500).default(""),
  beforeImageUrl: z.string().trim().max(500).default(""),
  afterImageUrl: z.string().trim().max(500).default(""),
  productsUsed: z.array(z.string().trim().max(100)).max(30).default([]),
  status: z.enum(["draft", "published"]).default("draft"),
  isSample: z.boolean().default(true)
});

function projectSlug(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "project";
}

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ projects: await getProjects("all") });
}

export async function POST(request: NextRequest) {
  if (!(await verifyAdmin())) return unauthorized();
  const parsed = projectSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid project.");
  const data = parsed.data;
  let slug = projectSlug(data.title);
  let suffix = 2;
  while (await sqlGet("SELECT id FROM projects WHERE slug = ?", [slug])) slug = `${projectSlug(data.title)}-${suffix++}`;
  const result = await sqlRun(`
      INSERT INTO projects (slug, title, category, location, description, image_url, before_image_url, after_image_url, products_used, status, is_sample)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [slug, data.title, data.category, data.location, data.description, data.imageUrl, data.beforeImageUrl, data.afterImageUrl, JSON.stringify(data.productsUsed), data.status, data.isSample ? 1 : 0]);
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid), slug }, { status: 201 });
}
