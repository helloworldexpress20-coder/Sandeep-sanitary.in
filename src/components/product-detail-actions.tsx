"use client";

import { useRouter } from "next/navigation";
import { Check, Heart, MessageCircle, Phone, ShoppingCart, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import type { Product, Settings } from "@/lib/types";
import { getWhatsAppUrl, productEnquiryMessage } from "@/lib/utils";
import { toCollectionItem, toggleCollection } from "@/components/collection-store";
import { addToCart } from "@/components/cart-store";
import { useLanguage } from "@/components/language-provider";

export function ProductDetailActions({ product, settings, productUrl }: { product: Product; settings: Settings; productUrl: string }) {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);
  const item = useMemo(() => toCollectionItem(product), [product]);
  const productName = language === "hi" && product.nameHi ? product.nameHi : product.name;
  const canOrder =
    product.price !== null &&
    (!product.isSample || product.model.startsWith("PRICE-")) &&
    product.stockStatus !== "out_of_stock" &&
    product.stockStatus !== "discontinued";
  const message = [
    "Hello Sandeep Sanitary,",
    "",
    canOrder ? "I would like to place a store pickup order enquiry:" : "I would like to ask about this product:",
    productEnquiryMessage({ ...product, name: productName }, productUrl),
    `Quantity: ${quantity}`,
    "Order type: Store pickup",
    "Payment: Pay at shop",
    "Please confirm current stock and final price."
  ].join("\n");

  const addCurrentProduct = () => {
    if (!canOrder) return;
    addToCart(product.slug, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const buyNow = () => {
    if (!canOrder) return;
    addToCart(product.slug, quantity);
    router.push("/cart");
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-12 items-center rounded-full border border-slate-200 bg-white px-2">
          <span className="px-2 text-xs font-bold text-slate-500">Qty</span>
          <input value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))} type="number" min="1" className="w-14 bg-transparent text-center font-bold text-navy outline-none" />
        </label>
        <button
          type="button"
          onClick={() => setWishlisted(toggleCollection("wishlist", item))}
          className={`flex h-12 items-center gap-2 rounded-full border px-5 text-sm font-bold transition ${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 text-navy hover:border-rose-300"}`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} /> Wishlist
        </button>
        <button
          type="button"
          onClick={addCurrentProduct}
          disabled={!canOrder}
          className={`flex h-12 items-center gap-2 rounded-full px-5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${added ? "bg-teal" : "bg-navy hover:bg-teal"}`}
        >
          {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />} {added ? t("Added to cart") : t("Add to cart")}
        </button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <a href={getWhatsAppUrl(settings.whatsapp, message)} target="_blank" rel="noopener noreferrer" className="button-primary">
          <MessageCircle className="h-4 w-4" /> {canOrder ? t("WhatsApp order") : t("Ask on WhatsApp")}
        </a>
        <button type="button" onClick={buyNow} disabled={!canOrder} className="button-secondary disabled:cursor-not-allowed disabled:opacity-50"><Zap className="h-4 w-4" /> {t("Buy now · Pickup")}</button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <a href={`tel:+91${settings.phone}`} className="flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 text-sm font-bold text-navy transition hover:border-teal hover:bg-mist"><Phone className="h-4 w-4" /> {t("Call the store")}</a>
        <a href={`/contact?product=${encodeURIComponent(product.name)}`} className="flex h-11 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-navy transition hover:border-teal hover:bg-mist">Send a website enquiry</a>
      </div>
      {!canOrder ? <p className="mt-3 text-xs leading-5 text-slate-500">The store needs to confirm the price before this product can be added to an order.</p> : null}
    </div>
  );
}
