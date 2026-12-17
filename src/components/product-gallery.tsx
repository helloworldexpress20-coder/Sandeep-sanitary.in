"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn } from "lucide-react";
import { useEffect, useState } from "react";
import type { ProductImage } from "@/lib/types";

export function ProductGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const gallery = images.length ? images : [{ id: 0, productId: 0, url: "/images/placeholders/hardware.svg", alt: `${productName} photo pending`, sortOrder: 0 }];
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const move = (direction: number) => {
    setActive((current) => (current + direction + gallery.length) % gallery.length);
  };

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxOpen, gallery.length]);

  return (
    <div>
      <div className="image-frame relative aspect-[4/4.4] bg-white">
        <Image
          src={gallery[active].url}
          alt={gallery[active].alt || `${productName} product photograph`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-contain p-5"
        />
        <button type="button" onClick={() => setLightboxOpen(true)} aria-label="Open product image zoom" className="absolute bottom-4 right-4 grid h-12 w-12 place-items-center rounded-full bg-white text-navy shadow-xl transition hover:bg-teal hover:text-white">
          <ZoomIn className="h-5 w-5" />
        </button>
        {gallery.length > 1 ? (
          <>
            <button type="button" onClick={() => move(-1)} aria-label="Previous product image" className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/92 shadow-lg"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => move(1)} aria-label="Next product image" className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/92 shadow-lg"><ChevronRight className="h-5 w-5" /></button>
          </>
        ) : null}
      </div>
      <div className="scrollbar-subtle mt-4 flex snap-x gap-3 overflow-x-auto pb-2">
        {gallery.map((image, index) => (
          <button key={image.id} type="button" onClick={() => setActive(index)} className={`relative h-24 w-24 shrink-0 snap-start overflow-hidden rounded-2xl border-2 bg-white ${index === active ? "border-teal" : "border-transparent"}`}>
            <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />
          </button>
        ))}
      </div>
      {lightboxOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy/95 p-4">
          <button type="button" onClick={() => setLightboxOpen(false)} aria-label="Close image zoom" className="absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white"><X className="h-5 w-5" /></button>
          <button type="button" onClick={() => move(-1)} aria-label="Previous image" className="absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white"><ChevronLeft className="h-6 w-6" /></button>
          <div className="relative h-[82vh] w-[82vw] cursor-zoom-in">
            <Image src={gallery[active].url} alt={gallery[active].alt || productName} fill sizes="82vw" className="object-contain" />
          </div>
          <button type="button" onClick={() => move(1)} aria-label="Next image" className="absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white"><ChevronRight className="h-6 w-6" /></button>
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs text-white"><Expand className="h-3.5 w-3.5" /> Use arrow keys to browse images</div>
        </div>
      ) : null}
    </div>
  );
}
