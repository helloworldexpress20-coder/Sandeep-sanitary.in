import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";

export const runtime = "nodejs";

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif"
};

export async function POST(request: NextRequest) {
  if (!(await verifyAdmin())) return unauthorized();
  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) return invalid("Choose an image file.");
  if (!allowedTypes[file.type]) return invalid("Use a JPG, PNG, WebP or AVIF image.");
  if (file.size > 8 * 1024 * 1024) return invalid("Image must be smaller than 8 MB.");
  const extension = allowedTypes[file.type];
  const filename = `${Date.now()}-${randomUUID()}${extension}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`sandeep-sanitary/${filename}`, file, {
      access: "public",
      addRandomSuffix: false
    });
    return NextResponse.json({ ok: true, url: blob.url }, { status: 201 });
  }
  if (process.env.VERCEL) {
    return NextResponse.json({ error: "Connect Vercel Blob and set BLOB_READ_WRITE_TOKEN to upload images on Vercel." }, { status: 503 });
  }
  const directory = path.join(process.cwd(), "public", "uploads");
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ ok: true, url: `/media/${filename}` }, { status: 201 });
}
