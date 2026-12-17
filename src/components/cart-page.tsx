"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Minus,
  MessageCircle,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2
} from "lucide-react";
import type { Product, Settings } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { clearCart, readCart, removeFromCart, subscribeToCart, updateCartQuantity, type CartEntry } from "@/components/cart-store";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/components/language-provider";

type PreparedOrder = {
  orderNumber: string;
  total: number;
  whatsappUrl: string;
};

export function CartPage({ settings }: { settings: Settings }) {
  const { language, t } = useLanguage();
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [preparedOrder, setPreparedOrder] = useState<PreparedOrder | null>(null);

  useEffect(() => {
    const syncCart = () => setEntries(readCart());
    syncCart();
    return subscribeToCart(syncCart);
  }, []);

  useEffect(() => {
    const slugs = entries.map((entry) => entry.slug);
    if (!slugs.length) {
      setProducts([]);
      setLoadingProducts(false);
      return;
    }
    const controller = new AbortController();
    setLoadingProducts(true);
    fetch(`/api/products?slugs=${encodeURIComponent(slugs.join(","))}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((payload) => setProducts(payload.products ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoadingProducts(false));
    return () => controller.abort();
  }, [entries]);

  const quantityBySlug = useMemo(() => new Map(entries.map((entry) => [entry.slug, entry.quantity])), [entries]);
  const validProducts = products.filter((product) => quantityBySlug.has(product.slug));
  const total = validProducts.reduce((sum, product) => {
    const unitPrice = product.discountedPrice ?? product.price ?? 0;
    return sum + unitPrice * (quantityBySlug.get(product.slug) ?? 0);
  }, 0);
  const canCheckout =
    validProducts.length > 0 &&
    validProducts.every((product) =>
      product.price !== null &&
      (!product.isSample || product.model.startsWith("PRICE-")) &&
      product.stockStatus !== "out_of_stock" &&
      product.stockStatus !== "discontinued"
    );

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: String(form.get("customerName") ?? ""),
          phone: String(form.get("phone") ?? ""),
          email: String(form.get("email") ?? ""),
          note: String(form.get("note") ?? ""),
          website: String(form.get("website") ?? ""),
          items: validProducts.map((product) => ({
            slug: product.slug,
            quantity: quantityBySlug.get(product.slug) ?? 1
          }))
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not prepare the order.");
      setPreparedOrder({
        orderNumber: payload.orderNumber,
        total: payload.total,
        whatsappUrl: payload.whatsappUrl
      });
      clearCart();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not prepare the order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (preparedOrder) {
    return (
      <section className="page-container py-16 sm:py-24">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-teal-100 bg-white p-7 text-center shadow-soft sm:p-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mist text-teal"><CheckCircle2 className="h-8 w-8" /></span>
          <p className="eyebrow mt-6 justify-center">{t("Order prepared")}</p>
          <h1 className="display-title mt-4 text-4xl text-navy sm:text-5xl">{t("One step left in WhatsApp.")}</h1>
          <p className="mt-5 text-base leading-8 text-slate-600">
            {language === "hi" ? "ऑर्डर " : "Order "}<strong className="text-navy">{preparedOrder.orderNumber}</strong>{language === "hi" ? " पुष्टि की प्रतीक्षा में सेव है। व्हाट्सऐप खोलें और अनुरोध भेजने के लिए Send दबाएँ।" : " is saved as pending confirmation. Open WhatsApp and press Send to submit your request to Sandeep Sanitary."}
          </p>
          <div className="mx-auto mt-7 max-w-xl rounded-2xl bg-slate-50 p-5 text-left">
            <p className="flex items-center gap-3 text-sm font-bold text-navy"><Store className="h-4 w-4 text-teal" /> {t("Store pickup only")}</p>
            <p className="mt-2 pl-7 text-sm leading-6 text-slate-600">{settings.address}</p>
            <p className="mt-3 flex items-center gap-3 text-sm text-slate-600"><Clock3 className="h-4 w-4 text-teal" /> {settings.openingHours}</p>
            <p className="mt-3 text-sm font-bold text-navy">{t("Order total:")} {formatCurrency(preparedOrder.total)} · {t("Pay at the shop")}</p>
          </div>
          <a href={preparedOrder.whatsappUrl} target="_blank" rel="noopener noreferrer" className="button-primary mt-8 w-full sm:w-auto">
            <MessageCircle className="h-4 w-4" /> {t("Continue to WhatsApp and send")}
          </a>
          <p className="mt-4 text-xs leading-5 text-slate-400">{language === "hi" ? "व्हाट्सऐप में ऑर्डर संदेश तैयार खुलेगा। पिकअप से पहले Sandeep Sanitary स्टॉक और अंतिम कीमत की पुष्टि करेगा।" : "WhatsApp opens with your order message prepared. Sandeep Sanitary confirms stock and the final amount before pickup."}</p>
          <Link href="/products" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-teal">Continue browsing <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#f5f8f8] py-14 sm:py-20">
      <div className="page-container">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="eyebrow">{t("Your shopping cart")}</p>
            <h1 className="display-title mt-4 text-4xl text-navy sm:text-5xl">{t("Choose for pickup.")}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">Review product quantities and prices, then send the order details to Sandeep Sanitary through WhatsApp.</p>
            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-teal-100 bg-white p-4">
              <Store className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
              <div><p className="font-bold text-navy">{t("STORE PICKUP ONLY")}</p><p className="mt-1 text-sm leading-6 text-slate-600">{language === "hi" ? "घर तक डिलीवरी या शिपिंग नहीं है। स्टॉक और अंतिम कीमत की पुष्टि के बाद दुकान पर भुगतान करें।" : "No home delivery or shipping. Pay at the shop after stock and final price are confirmed."}</p></div>
            </div>

            <div className="mt-7 space-y-4">
              {loadingProducts ? <div className="surface-card grid min-h-48 place-items-center text-sm font-bold text-slate-500">Loading your saved cart…</div> : null}
              {!loadingProducts && validProducts.length === 0 ? (
                <div className="surface-card grid min-h-80 place-items-center p-8 text-center">
                  <div>
                    <ShoppingCart className="mx-auto h-12 w-12 text-teal" />
                    <h2 className="mt-5 font-display text-2xl font-bold text-navy">{t("Your cart is empty.")}</h2>
                    <p className="mt-2 text-sm text-slate-500">Explore products with a listed price and add them to your pickup cart.</p>
                    <Link href="/products" className="button-primary mt-6">{t("Browse products")}</Link>
                  </div>
                </div>
              ) : validProducts.map((product) => {
                const quantity = quantityBySlug.get(product.slug) ?? 1;
                const unitPrice = product.discountedPrice ?? product.price;
                const eligible = unitPrice !== null && (!product.isSample || product.model.startsWith("PRICE-"));
                const productName = language === "hi" && product.nameHi ? product.nameHi : product.name;
                const categoryName = language === "hi" && product.categoryNameHi ? product.categoryNameHi : product.categoryName;
                return (
                  <Reveal key={product.slug}>
                    <article className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <div className="image-frame relative h-28 w-full shrink-0 bg-white sm:w-32">
                        <Image src={product.images[0]?.url ?? "/images/placeholders/hardware.svg"} alt={product.images[0]?.alt || `${product.name} placeholder`} fill sizes="128px" className="object-contain p-2" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal">{categoryName}</p>
                        <h2 className="mt-1 font-display text-xl font-bold text-navy"><Link href={`/products/${product.slug}`}>{productName}</Link></h2>
                        <p className="mt-1 text-xs text-slate-500">{product.brand || "Brand to confirm"} · {product.model || "Model to confirm"}</p>
                        <p className="mt-2 text-sm font-extrabold text-navy">{formatCurrency(unitPrice)} each</p>
                        {!eligible ? <p className="mt-1 text-xs text-amber-700">Price confirmation required before ordering.</p> : null}
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                        <div className="flex items-center gap-2 rounded-full border border-slate-200 p-1">
                          <button type="button" aria-label={`Reduce quantity of ${product.name}`} onClick={() => updateCartQuantity(product.slug, quantity - 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-slate-100"><Minus className="h-3.5 w-3.5" /></button>
                          <span className="w-7 text-center text-sm font-bold text-navy">{quantity}</span>
                          <button type="button" aria-label={`Increase quantity of ${product.name}`} onClick={() => updateCartQuantity(product.slug, quantity + 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-slate-100"><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                        <p className="text-sm font-extrabold text-navy">{formatCurrency((unitPrice ?? 0) * quantity)}</p>
                        <button type="button" onClick={() => removeFromCart(product.slug)} className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /> {t("Remove")}</button>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>

          <aside className="space-y-5">
            <Reveal className="surface-card p-6">
              <h2 className="font-display text-2xl font-bold text-navy">{t("Pickup and payment")}</h2>
              <div className="mt-5 space-y-4 text-sm">
                <p className="flex gap-3 text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> {settings.address}</p>
                <p className="flex gap-3 text-slate-600"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> {settings.openingHours}</p>
                <p className="flex gap-3 text-slate-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> Payment at the physical store after owner confirmation.</p>
              </div>
              <div className="mt-6 border-t border-slate-100 pt-5">
                <div className="flex justify-between text-sm text-slate-500"><span>{t("Items subtotal")}</span><span>{formatCurrency(total)}</span></div>
                <div className="mt-3 flex justify-between text-lg font-extrabold text-navy"><span>{t("Total to confirm")}</span><span>{formatCurrency(total)}</span></div>
                <p className="mt-3 text-xs leading-5 text-slate-400">No delivery fee, shipping charge, or online payment is collected by this website.</p>
              </div>
            </Reveal>

            <Reveal className="surface-card p-6">
              <h2 className="font-display text-2xl font-bold text-navy">{t("Customer details")}</h2>
              <form onSubmit={submitOrder} className="mt-5 space-y-4">
                <label className="block"><span className="form-label">{t("Your name")}</span><input name="customerName" required minLength={2} maxLength={80} className="form-field" placeholder={language === "hi" ? "ग्राहक का नाम" : "Customer name"} /></label>
                <label className="block"><span className="form-label">{t("Mobile number")}</span><input name="phone" required minLength={10} maxLength={15} inputMode="tel" className="form-field" placeholder={language === "hi" ? "10 अंकों का मोबाइल नंबर" : "10-digit mobile number"} /></label>
                <label className="block"><span className="form-label">{t("Email (optional)")}</span><input name="email" type="email" maxLength={120} className="form-field" placeholder={language === "hi" ? "ईमेल पता" : "Email address"} /></label>
                <label className="block"><span className="form-label">{t("Customer note (optional)")}</span><textarea name="note" maxLength={600} className="form-field min-h-24" placeholder={language === "hi" ? "प्रश्न या पिकअप का पसंदीदा समय" : "Questions or preferred pickup time"} /></label>
                <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
                {error ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
                <button disabled={submitting || loadingProducts || !canCheckout} className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-50">
                  {submitting ? (language === "hi" ? "ऑर्डर तैयार हो रहा है…" : "Preparing order…") : <><MessageCircle className="h-4 w-4" /> {t("Create order & continue to WhatsApp")}</>}
                </button>
                {!canCheckout && validProducts.length ? <p className="text-xs leading-5 text-amber-700">Remove unpriced or sample items, or ask the store for verified pricing before checkout.</p> : null}
                <p className="text-center text-xs leading-5 text-slate-400">Your order is pending until the store confirms availability. WhatsApp opens with a prepared message; you still press Send.</p>
              </form>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}
