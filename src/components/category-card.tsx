"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import type { Category } from "@/lib/types";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/components/language-provider";

export function CategoryCard({ category, index = 0, compact = false }: { category: Category; index?: number; compact?: boolean }) {
  const { language, t } = useLanguage();
  const categoryName = language === "hi" && category.nameHi ? category.nameHi : t(category.name);
  const categoryDescription = language === "hi" && category.descriptionHi ? category.descriptionHi : t(category.description);
  return (
    <Reveal delay={Math.min(index, 6) * 0.06} className="h-full">
      <Link href={`/categories/${category.slug}`} className="surface-card group relative flex h-full flex-col overflow-hidden">
        <div className={`image-frame m-3 ${compact ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
          <Image src={category.image || "/images/placeholders/hardware.svg"} alt={`${category.name} category placeholder`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/55 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/92 px-3 py-1.5 text-xs font-bold text-navy">
            <Layers3 className="h-3.5 w-3.5 text-teal" /> {category.productCount ?? 0} {t("sample products")}
          </div>
        </div>
        <div className="flex flex-1 items-start justify-between gap-4 p-5 pt-3">
          <div>
            <h3 className="font-display text-xl font-bold text-navy transition group-hover:text-teal">{categoryName}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">{categoryDescription}</p>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist text-teal transition group-hover:bg-teal group-hover:text-white"><ArrowUpRight className="h-4 w-4" /></span>
        </div>
      </Link>
    </Reveal>
  );
}
