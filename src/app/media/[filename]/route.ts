import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const mimeTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif"
};

export async function GET(_request: NextRequest, context: { params: Promise<{ filename: string }> }) {
  const { filename } = await context.params;
  if (!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|avif)$/i.test(filename)) {
    return new NextResponse("Not found", { status: 404 });
  }
  const extension = path.extname(filename).toLowerCase();
  try {
    const image = await readFile(path.join(process.cwd(), "public", "uploads", filename));
    return new NextResponse(image, {
      headers: {
        "Content-Type": mimeTypes[extension],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
