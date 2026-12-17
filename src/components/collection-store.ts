"use client";

import type { Product } from "@/lib/types";

export type CollectionItem = {
  slug: string;
  name: string;
  nameHi?: string;
  price: number | null;
  image: string;
};

export function toCollectionItem(product: Product): CollectionItem {
  return {
    slug: product.slug,
    name: product.name,
    nameHi: product.nameHi,
    price: product.discountedPrice ?? product.price,
    image: product.images[0]?.url ?? "/images/placeholders/hardware.svg"
  };
}

export function readCollection(key: "wishlist" | "enquiry-list") {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]") as CollectionItem[];
  } catch {
    return [];
  }
}

export function toggleCollection(key: "wishlist" | "enquiry-list", item: CollectionItem) {
  const items = readCollection(key);
  const exists = items.some((entry) => entry.slug === item.slug);
  const next = exists ? items.filter((entry) => entry.slug !== item.slug) : [...items, item];
  localStorage.setItem(key, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("sandeep-collection-update", { detail: { key } }));
  return !exists;
}
