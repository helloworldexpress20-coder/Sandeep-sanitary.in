import { NextRequest, NextResponse } from "next/server";
import { getCategoryBySlug, getProductBySlug } from "@/lib/db";
import { renderCategoryPlaceholder, renderProductPlaceholder } from "@/lib/catalog-placeholders";

export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, context: { params: Promise<{ type: string; slug: string }> }) {
  const { type, slug: routeSlug } = await context.params;
  const slug = routeSlug.replace(/\.svg$/i, "");
  if (type === "products") {
    const product = await getProductBySlug(slug);
    if (!product) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(renderProductPlaceholder(product.slug, product.name), {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=300" }
    });
  }
  if (type === "categories") {
    const category = await getCategoryBySlug(slug);
    if (!category) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(renderCategoryPlaceholder(category.slug, category.name), {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=300" }
    });
  }
  return new NextResponse("Not found", { status: 404 });
}
