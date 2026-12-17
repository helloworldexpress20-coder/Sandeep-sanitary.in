import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getProjects, sqlGet, sqlRun } from "@/lib/db";

const projectUpdateSchema = z.object({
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

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const current = await sqlGet<{ id: number; slug: string }>("SELECT id, slug FROM projects WHERE id = ?", [Number(id)]);
  if (!current) return invalid("Project not found.");
  const parsed = projectUpdateSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid project.");
  const data = parsed.data;
  await sqlRun(`
    UPDATE projects SET title = ?, category = ?, location = ?, description = ?, image_url = ?, before_image_url = ?, after_image_url = ?, products_used = ?, status = ?, is_sample = ?
    WHERE id = ?
  `, [data.title, data.category, data.location, data.description, data.imageUrl, data.beforeImageUrl, data.afterImageUrl, JSON.stringify(data.productsUsed), data.status, data.isSample ? 1 : 0, current.id]);
  return NextResponse.json({ ok: true, project: (await getProjects("all")).find((project) => project.id === current.id) });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const result = await sqlRun("DELETE FROM projects WHERE id = ?", [Number(id)]);
  if (!result.changes) return invalid("Project not found.");
  return NextResponse.json({ ok: true });
}
