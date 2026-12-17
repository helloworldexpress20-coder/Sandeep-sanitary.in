import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessagesSquare } from "lucide-react";
import { CategoryCard } from "@/components/category-card";
import { CatalogControls } from "@/components/catalog-controls";
import { ProductGrid } from "@/components/product-grid";
import { SampleNotice } from "@/components/sample-notice";
import { SectionHeading } from "@/components/section-heading";
import { Reveal } from "@/components/reveal";
import { getCategoryBySlug, getCategories, getProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  return category ? { title: category.name, description: category.description, alternates: { canonical: `/categories/${category.slug}` } } : { title: "Category Not Found" };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const query = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const products = await getProducts({
    category: slug,
    search: typeof query.search === "string" ? query.search : undefined,
    sort: typeof query.sort === "string" ? (query.sort as "featured") : "featured",
    minPrice: typeof query.minPrice === "string" ? Number(query.minPrice) : undefined,
    maxPrice: typeof query.maxPrice === "string" ? Number(query.maxPrice) : undefined
  });
  const [children, allCategories] = await Promise.all([getCategories(category.id), getCategories()]);

  return (
    <>
      <section className="relative overflow-hidden bg-navy pb-24 pt-20 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <Link href="/categories" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-bright"><ArrowLeft className="h-3.5 w-3.5" /> All categories</Link>
          <SectionHeading eyebrow="Product category" title={category.name} titleHi={category.nameHi} description={category.description} descriptionHi={category.descriptionHi} light />
          <Reveal className="mt-8"><div className="glass-panel inline-flex items-center gap-3 rounded-2xl px-5 py-3 text-sm text-white/75"><MessagesSquare className="h-4 w-4 text-teal-bright" /> Need a specific model or size? Ask the store directly.</div></Reveal>
        </div>
      </section>
      <section className="bg-[#f5f8f8] pb-24 pt-10">
        <div className="page-container">
          {children.length ? (
            <>
              <h2 className="font-display text-2xl font-bold text-navy">Browse subcategories</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children.map((item, index) => <CategoryCard key={item.id} category={item} index={index} compact />)}</div>
            </>
          ) : null}
          <div className="mt-12"><CatalogControls categories={allCategories} resultCount={products.length} /></div>
          <Reveal className="mt-6"><SampleNotice compact /></Reveal>
          <div className="mt-7"><ProductGrid products={products} emptyMessage={`No sample products are assigned to ${category.name} yet.`} /></div>
        </div>
      </section>
    </>
  );
}
