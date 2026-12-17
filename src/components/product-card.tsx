"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Check, Heart, Plus, ShoppingCart } from "lucide-react";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { formatCurrency, stockLabel } from "@/lib/utils";
import { toCollectionItem, toggleCollection } from "@/components/collection-store";
import { addToCart } from "@/components/cart-store";
import { useLanguage } from "@/components/language-provider";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);
  const { language, t } = useLanguage();
  const collectionItem = useMemo(() => toCollectionItem(product), [product]);
  const image = product.images[0]?.url ?? "/images/placeholders/hardware.svg";
  const hasPrice = product.price !== null;
  const canOrder =
    hasPrice &&
    (!product.isSample || product.model.startsWith("PRICE-")) &&
    product.stockStatus !== "out_of_stock" &&
    product.stockStatus !== "discontinued";
  const productName = language === "hi" && product.nameHi ? product.nameHi : product.name;
  const categoryName = language === "hi" && product.categoryNameHi ? product.categoryNameHi : t(product.categoryName ?? "Product");
  const productDescription = language === "hi" && product.descriptionHi ? product.descriptionHi : product.description;

  const handleWishlist = () => {
    setWishlisted(toggleCollection("wishlist", collectionItem));
  };

  const handleAddToCart = () => {
    if (!canOrder) return;
    addToCart(product.slug);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article
      className="surface-card group relative flex h-full flex-col overflow-hidden transition duration-300"
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <div className="image-frame relative m-3 aspect-[4/3]">
        <Image src={image} alt={product.images[0]?.alt || `${productName} product photo placeholder`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-contain p-2" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {product.isSample ? (
            <span className="status-pill warning bg-white/95">{product.model.startsWith("PRICE-") ? "Owner price guide" : "Sample data"}</span>
          ) : null}
          {product.discountedPrice !== null ? (
            <span className="status-pill success">Special price</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-navy shadow-lg transition hover:text-rose-600"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-teal">
          <span>{categoryName}</span>
          {product.brand ? <BadgeCheck className="h-3.5 w-3.5" /> : null}
        </div>
        <h3 className="mt-2 font-display text-xl font-bold leading-snug text-navy">
          <Link href={`/products/${product.slug}`} className="transition hover:text-teal">{productName}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{productDescription}</p>
        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-400">{t(stockLabel(product.stockStatus))}</p>
              <p className="mt-1 text-lg font-extrabold text-navy">
                {formatCurrency(product.discountedPrice ?? product.price)}
                {product.discountedPrice !== null && product.price !== null ? (
                  <del className="ml-2 text-xs font-semibold text-slate-400">{formatCurrency(product.price)}</del>
                ) : null}
              </p>
            </div>
            <Link href={`/products/${product.slug}`} className="grid h-11 w-11 place-items-center rounded-full bg-navy text-white transition hover:bg-teal">
              <Plus className="h-4 w-4" />
            </Link>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!canOrder}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${
              added ? "bg-teal text-white" : "bg-navy text-white hover:bg-teal"
            }`}
          >
            {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
            {added ? t("Added to cart") : canOrder ? t("Add to cart · Store pickup") : t("Price confirmation required")}
          </button>
          {!hasPrice ? <p className="mt-2 text-center text-xs text-slate-400">Ask the store for a verified price.</p> : null}
        </div>
      </div>
    </article>
  );
}
