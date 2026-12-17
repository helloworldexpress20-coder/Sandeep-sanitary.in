import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug, getProducts } from "@/lib/db";
import type { ProductQuery } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const requestedSlugs = params.get("slugs")?.split(",").map((slug) => slug.trim()).filter(Boolean);
  if (requestedSlugs?.length) {
    const products = (await Promise.all(requestedSlugs.slice(0, 100).map((slug) => getProductBySlug(slug)))).filter(Boolean);
    return NextResponse.json({ products });
  }
  const numeric = (key: string) => {
    const value = params.get(key);
    return value ? Number(value) : undefined;
  };
  const query: ProductQuery = {
    search: params.get("search") ?? undefined,
    category: params.get("category") ?? undefined,
    sort: (params.get("sort") as ProductQuery["sort"]) ?? "featured",
    minPrice: numeric("minPrice"),
    maxPrice: numeric("maxPrice"),
    featured: params.get("featured") === "true",
    limit: Math.min(Number(params.get("limit")) || 60, 200)
  };
  return NextResponse.json({ products: await getProducts(query) });
}
