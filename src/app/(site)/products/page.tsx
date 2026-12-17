import Link from "next/link";
import { ArrowLeft, Boxes, SearchCheck } from "lucide-react";
import { CatalogControls } from "@/components/catalog-controls";
import { ProductGrid } from "@/components/product-grid";
import { Reveal } from "@/components/reveal";
import { SampleNotice } from "@/components/sample-notice";
import { SectionHeading } from "@/components/section-heading";
import { getCategories, getProducts } from "@/lib/db";
import type { ProductQuery } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Product Catalogue",
  description: "Search Sandeep Sanitary sample product categories including sanitaryware, bathroom fittings, plumbing materials, paints and lighting."
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === "string" ? String(params[key]) : undefined;
  const query: ProductQuery = {
    search: value("search"),
    category: value("category"),
    sort: (value("sort") as ProductQuery["sort"]) ?? "featured",
    minPrice: value("minPrice") ? Number(value("minPrice")) : undefined,
    maxPrice: value("maxPrice") ? Number(value("maxPrice")) : undefined,
    limit: 200
  };
  const [categories, products] = await Promise.all([getCategories(), getProducts(query)]);

  return (
    <>
      <section className="relative overflow-hidden bg-navy pb-20 pt-24 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-bright"><ArrowLeft className="h-3.5 w-3.5" /> Back home</Link>
          <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
            <SectionHeading eyebrow="Product catalogue" title="Search smarter. Enquire faster." description="Filter the demonstration catalogue by category and price, then add relevant products to one WhatsApp-ready enquiry list." light />
            <Reveal>
              <div className="glass-panel flex items-center gap-4 rounded-3xl p-5">
                <SearchCheck className="h-10 w-10 text-teal-bright" />
                <div><p className="font-bold">Search across product data</p><p className="mt-1 text-sm text-white/55">Name, brand, model, category and product type.</p></div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <section className="-mt-10 bg-[#f5f8f8] pb-24">
        <div className="page-container">
          <CatalogControls categories={categories} resultCount={products.length} />
          <Reveal className="mt-6"><SampleNotice /></Reveal>
          <div className="mt-8"><ProductGrid products={products} emptyMessage="No matching products found." /></div>
          <Reveal className="surface-card mt-10 flex flex-col items-center gap-4 p-8 text-center">
            <Boxes className="h-10 w-10 text-teal" />
            <h2 className="font-display text-2xl font-bold text-navy">Can’t find the exact product?</h2>
            <p className="max-w-2xl text-sm leading-7 text-slate-500">Send a product name, photograph or requirement to the store. The catalogue is editable and can be expanded as verified inventory is added.</p>
            <Link href="/contact" className="button-primary">Ask Sandeep Sanitary</Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
