import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/db";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseRoutes = ["", "/products", "/categories", "/price-guide", "/gallery", "/projects", "/reviews", "/about", "/contact", "/privacy", "/terms"];
  const [categoryData, productData] = await Promise.all([getCategories(), getProducts({ limit: 500 })]);
  const categories = categoryData.map((category) => ({ url: absoluteUrl(`/categories/${category.slug}`), changeFrequency: "weekly" as const, priority: 0.7 }));
  const products = productData.map((product) => ({ url: absoluteUrl(`/products/${product.slug}`), changeFrequency: "weekly" as const, priority: 0.64 }));
  return [
    ...baseRoutes.map((route) => ({ url: absoluteUrl(route || "/"), changeFrequency: "weekly" as const, priority: route === "" ? 1 : 0.8 })),
    ...categories,
    ...products
  ];
}
