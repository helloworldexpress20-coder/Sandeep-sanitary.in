"use client";

import Image from "next/image";
import { Camera, ChevronLeft, ChevronRight, ImageOff, MapPin, X, ZoomIn } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { GalleryItem } from "@/lib/types";

const filters = ["All Photos", "Shop Exterior", "Shop Interior", "Sanitaryware", "Paints", "Plumbing", "Lighting", "Product Shelves", "Shop Owner"];

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [activeFilter, setActiveFilter] = useState("All Photos");
  const [selected, setSelected] = useState<number | null>(null);
  const filtered = useMemo(
    () => activeFilter === "All Photos" ? items : items.filter((item) => item.category.toLowerCase() === activeFilter.toLowerCase()),
    [activeFilter, items]
  );

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (selected === null) return;
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowLeft") setSelected((current) => current === null ? null : (current - 1 + filtered.length) % filtered.length);
      if (event.key === "ArrowRight") setSelected((current) => current === null ? null : (current + 1) % filtered.length);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selected, filtered.length]);

  return (
    <div>
      <div className="scrollbar-subtle flex gap-2 overflow-x-auto pb-3">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition ${activeFilter === filter ? "bg-navy text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-teal hover:text-teal"}`}
          >
            {filter}
          </button>
        ))}
      </div>
      {filtered.length ? (
        <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {filtered.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(index)}
              className="image-frame group relative mb-5 block w-full break-inside-avoid text-left"
            >
              <Image src={item.imageUrl} alt={item.title} width={900} height={1100} className="h-auto w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent to-transparent opacity-70 transition group-hover:opacity-95" />
              <span className="absolute bottom-5 left-5 right-5 text-white">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-teal-bright"><Camera className="h-3.5 w-3.5" /> {item.category}</span>
                <strong className="mt-2 block font-display text-xl">{item.title}</strong>
                {item.caption ? <span className="mt-1 block text-sm text-white/65">{item.caption}</span> : null}
              </span>
              <span className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/92 text-navy opacity-0 transition group-hover:opacity-100"><ZoomIn className="h-4 w-4" /></span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="image-frame relative min-h-[470px]">
            <Image src="/images/hero-showroom.jpg" alt="Decorative showroom background awaiting real shop gallery" fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
            <div className="absolute inset-0 bg-navy/62" />
            <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-white">
              <div>
                <ImageOff className="mx-auto h-12 w-12 text-teal-bright" />
                <h2 className="display-title mt-6 text-4xl">Original shop photographs pending.</h2>
                <p className="mx-auto mt-4 max-w-lg text-white/70">The background is decorative only. Genuine owner-approved storefront, interior, product-shelf and team photos can be uploaded in Admin → Gallery.</p>
              </div>
            </div>
          </div>
          <div className="surface-card p-8">
            <p className="eyebrow">Photography checklist</p>
            <h2 className="display-title mt-4 text-4xl text-navy">What will make this gallery authentic.</h2>
            <div className="mt-7 space-y-4">
              {["Shop exterior and entrance", "Interior showroom and displays", "Sanitaryware and fitting shelves", "Paint, plumbing and lighting sections", "Owner portrait with permission", "Customer work only with consent"].map((label) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-navy"><Camera className="h-4 w-4 text-teal" /> {label}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selected !== null && filtered[selected] ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy/96 p-4">
          <button type="button" onClick={() => setSelected(null)} className="absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white"><X className="h-5 w-5" /></button>
          <button type="button" onClick={() => setSelected((current) => current === null ? null : (current - 1 + filtered.length) % filtered.length)} className="absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white"><ChevronLeft className="h-6 w-6" /></button>
          <div className="relative h-[82vh] w-[82vw]">
            <Image src={filtered[selected].imageUrl} alt={filtered[selected].title} fill sizes="82vw" className="object-contain" />
          </div>
          <button type="button" onClick={() => setSelected((current) => current === null ? null : (current + 1) % filtered.length)} className="absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white"><ChevronRight className="h-6 w-6" /></button>
          <div className="absolute bottom-6 max-w-lg rounded-2xl bg-white/10 px-5 py-3 text-center text-white backdrop-blur">
            <p className="font-bold">{filtered[selected].title}</p>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-white/65"><MapPin className="h-3 w-3" /> {filtered[selected].category}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
