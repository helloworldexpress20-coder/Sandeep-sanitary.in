"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { FormEvent, useState } from "react";
import type { Category } from "@/lib/types";
import { useLanguage } from "@/components/language-provider";

export function CatalogControls({ categories, resultCount }: { categories: Category[]; resultCount: number }) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "featured");

  const apply = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort !== "featured") params.set("sort", sort);
    router.push(`/products?${params.toString()}`);
    setFiltersOpen(false);
  };

  const reset = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
    router.push("/products");
  };

  return (
    <div className="surface-card overflow-hidden">
      <form onSubmit={apply} className="grid gap-3 p-4 lg:grid-cols-[1.7fr_1fr_0.65fr_0.65fr_0.85fr_auto]">
        <label className="relative">
          <span className="sr-only">Search products</span>
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="form-field pl-11" placeholder={language === "hi" ? "उत्पाद, ब्रांड, मॉडल या प्रकार खोजें" : "Search product, brand, model or type"} />
        </label>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="form-field" aria-label="Product category">
          <option value="">{language === "hi" ? "सभी श्रेणियाँ" : "All categories"}</option>
          {categories.map((item) => <option key={item.id} value={item.slug}>{language === "hi" && item.nameHi ? item.nameHi : t(item.name)}</option>)}
        </select>
        <input value={minPrice} onChange={(event) => setMinPrice(event.target.value)} type="number" min="0" className="form-field" placeholder="Min ₹" aria-label="Minimum price" />
        <input value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} type="number" min="0" className="form-field" placeholder="Max ₹" aria-label="Maximum price" />
        <select value={sort} onChange={(event) => setSort(event.target.value)} className="form-field" aria-label="Sort products">
          <option value="featured">Featured first</option>
          <option value="newest">Newest first</option>
          <option value="name">Name A–Z</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
        <button type="submit" className="button-primary min-h-[3.25rem] px-5"><Filter className="h-4 w-4" /> Apply</button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
        <p className="text-sm font-bold text-navy">{resultCount} catalogue {resultCount === 1 ? "result" : "results"} <span className="ml-2 font-medium text-slate-400">Sample-safe until verified by the owner.</span></p>
        <button type="button" onClick={reset} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-teal"><RotateCcw className="h-3.5 w-3.5" /> Reset filters</button>
      </div>
      <button type="button" onClick={() => setFiltersOpen(!filtersOpen)} className="flex w-full items-center justify-center gap-2 border-t border-slate-100 px-5 py-3 text-sm font-bold text-navy lg:hidden">
        <SlidersHorizontal className="h-4 w-4" /> {filtersOpen ? "Hide compact filters" : "Show compact filters"}
      </button>
      {filtersOpen ? (
        <div className="grid gap-3 border-t border-slate-100 bg-slate-50 p-4 sm:grid-cols-2 lg:hidden">
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="form-field">
            <option value="">{language === "hi" ? "सभी श्रेणियाँ" : "All categories"}</option>
            {categories.map((item) => <option key={item.id} value={item.slug}>{language === "hi" && item.nameHi ? item.nameHi : t(item.name)}</option>)}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="form-field">
            <option value="featured">Featured first</option>
            <option value="newest">Newest first</option>
            <option value="name">Name A–Z</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>
      ) : null}
    </div>
  );
}
