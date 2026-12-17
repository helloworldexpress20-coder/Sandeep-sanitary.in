"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Clock3,
  Heart,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { Product, Settings } from "@/lib/types";
import { formatCurrency, getWhatsAppUrl } from "@/lib/utils";
import type { CollectionItem } from "@/components/collection-store";
import { readCollection } from "@/components/collection-store";
import { cartQuantityCount, readCart, subscribeToCart } from "@/components/cart-store";
import { useLanguage } from "@/components/language-provider";

const navigation = [
  ["Home", "/"],
  ["Categories", "/categories"],
  ["Price Guide", "/price-guide"],
  ["Gallery", "/gallery"],
  ["Projects", "/projects"],
  ["Reviews", "/reviews"],
  ["About", "/about"],
  ["Contact", "/contact"]
];

const productCategories = [
  ["Sanitaryware", "/categories/sanitaryware"],
  ["Bathroom Fittings", "/categories/bathroom-fittings"],
  ["Plumbing Materials", "/categories/plumbing-materials"],
  ["Water Storage", "/categories/water-storage"],
  ["Paints", "/categories/paints"],
  ["Electrical & Lighting", "/categories/electrical-lighting"],
  ["Home Improvement", "/categories/home-improvement"]
];

export function HeaderClient({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    setMenuOpen(false);
    setProductsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const updateWishlist = () => setItems(readCollection("wishlist"));
    const updateCart = () => setCartCount(cartQuantityCount(readCart()));
    updateWishlist();
    updateCart();
    window.addEventListener("sandeep-collection-update", updateWishlist);
    const unsubscribeCart = subscribeToCart(updateCart);
    window.addEventListener("storage", updateWishlist);
    return () => {
      window.removeEventListener("sandeep-collection-update", updateWishlist);
      unsubscribeCart();
      window.removeEventListener("storage", updateWishlist);
    };
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(`/api/products?search=${encodeURIComponent(query)}&limit=5`, {
          signal: controller.signal
        });
        const payload = await response.json();
        setResults(payload.products ?? []);
      } catch {
        setResults([]);
      }
    }, 220);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  const collectionMessage = useMemo(() => {
    const names = items.map((item, index) => `${index + 1}. ${item.name}`).join("\n");
    return `Hello Sandeep Sanitary,\n\nI am interested in the following products:\n\n${names}\n\nPlease share availability and price details.`;
  }, [items]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    window.location.href = `/products?search=${encodeURIComponent(query.trim())}`;
  };

  return (
    <>
      <div className="sticky top-0 z-50">
        <div className="hidden bg-navy text-white md:block">
          <div className="page-container flex h-9 items-center justify-between text-[11px] font-semibold text-white/72">
            <p>{language === "hi" ? `${settings.businessName} में आपका स्वागत है। ${settings.taglineHi}` : `Welcome to ${settings.businessName}. ${settings.tagline}`}</p>
            <div className="flex items-center gap-5">
              <a href={`tel:+91${settings.phone}`} className="flex items-center gap-1.5 hover:text-white"><Phone className="h-3 w-3" /> {settings.phone}</a>
              <span className="flex items-center gap-1.5"><Clock3 className="h-3 w-3" /> {settings.openingHours}</span>
            </div>
          </div>
        </div>
        <header className="border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
          <div className="page-container flex h-[74px] items-center justify-between gap-5">
            <Link href="/" className="shrink-0">
              <Image src="/logo.svg" alt="Sandeep Sanitary home" width={220} height={64} className="h-[52px] w-auto" priority />
            </Link>
            <nav className="hidden items-center gap-1 xl:flex">
              <Link href="/" className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${pathname === "/" ? "bg-mist text-teal" : "text-slate-600 hover:bg-slate-50 hover:text-navy"}`}>{t("Home")}</Link>
              <div
                className="relative"
                onMouseEnter={() => setProductsOpen(true)}
                onMouseLeave={() => setProductsOpen(false)}
              >
                <Link href="/products" className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-bold transition ${pathname.startsWith("/products") ? "bg-mist text-teal" : "text-slate-600 hover:bg-slate-50 hover:text-navy"}`}>
                  {t("Products")} <ChevronDown className={`h-3.5 w-3.5 transition ${productsOpen ? "rotate-180" : ""}`} />
                </Link>
                {productsOpen ? (
                  <div className="absolute left-1/2 top-full w-[640px] -translate-x-1/2 rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal">Product categories</p>
                        <p className="mt-1 text-sm text-slate-500">Browse the full sample catalogue.</p>
                      </div>
                      <Link href="/products" className="text-sm font-bold text-teal">View all products</Link>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {productCategories.map(([label, href]) => (
                        <Link key={href} href={href} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-navy transition hover:bg-mist hover:text-teal">
                          {t(label)}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
              {navigation.slice(1).map(([label, href]) => (
                <Link key={href} href={href} className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${pathname.startsWith(href) ? "bg-mist text-teal" : "text-slate-600 hover:bg-slate-50 hover:text-navy"}`}>
                  {t(label)}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search products" className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-navy transition hover:border-teal hover:bg-mist">
                <Search className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setLanguage(language === "en" ? "hi" : "en")} aria-label="Change website language" className="h-10 rounded-full border border-slate-200 px-3 text-xs font-extrabold text-navy transition hover:border-teal hover:bg-mist">
                {language === "en" ? "हिंदी" : "EN"}
              </button>
              <button
                type="button"
                onClick={() => setCollectionOpen(true)}
                aria-label="Open wishlist"
                className="relative hidden h-10 w-10 place-items-center rounded-full border border-slate-200 text-navy transition hover:border-teal hover:bg-mist sm:grid"
              >
                <Heart className="h-4 w-4" />
              </button>
              <Link href="/cart" aria-label="Open shopping cart" className="relative grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-navy transition hover:border-teal hover:bg-mist">
                <ShoppingCart className="h-4 w-4" />
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-teal px-1 text-[10px] font-extrabold text-white">{cartCount}</span>
              </Link>
              <a
                href={getWhatsAppUrl(settings.whatsapp, "Hello Sandeep Sanitary, I would like to enquire about your products.")}
                target="_blank"
                rel="noopener noreferrer"
                className="button-primary hidden min-h-10 px-4 py-2 lg:inline-flex"
              >
                <MessageCircle className="h-4 w-4" /> {t("WhatsApp")}
              </a>
              <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full bg-navy text-white xl:hidden">
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-[60] bg-navy text-white">
          <div className="flex h-[74px] items-center justify-between border-b border-white/10 px-5">
            <Image src="/logo.svg" alt="Sandeep Sanitary" width={220} height={64} className="h-[52px] w-auto rounded-xl bg-white p-1.5" />
            <button type="button" onClick={() => setMenuOpen(false)} className="grid h-11 w-11 place-items-center rounded-full bg-white/10"><X className="h-5 w-5" /></button>
          </div>
          <nav className="h-[calc(100vh-74px)] overflow-y-auto px-5 py-8">
            {[["Home", "/"], ...navigation.slice(1)].map(([label, href], index) => (
              <Link key={href} href={href} className="flex items-center justify-between border-b border-white/10 py-5 font-display text-3xl font-bold">
                <span>{t(label)}</span><span className="text-xs text-teal-bright">0{index + 1}</span>
              </Link>
            ))}
            <Link href="/products" className="mt-7 flex items-center justify-between rounded-2xl bg-teal px-5 py-4 font-bold">
              {t("Explore all products")} <Search className="h-4 w-4" />
            </Link>
            <a href={`tel:+91${settings.phone}`} className="button-ghost mt-4 w-full"><Phone className="h-4 w-4" /> {settings.phone}</a>
          </nav>
        </div>
      ) : null}

      {searchOpen ? (
        <div className="fixed inset-0 z-[70] bg-navy/80 p-4 backdrop-blur-md sm:p-8" onMouseDown={() => setSearchOpen(false)}>
          <div className="mx-auto max-w-3xl rounded-[2rem] bg-white p-6 shadow-2xl sm:p-8" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">{t("Global search")}</p>
                <h2 className="display-title mt-2 text-3xl text-navy">{t("Find the right product.")}</h2>
              </div>
              <button type="button" onClick={() => setSearchOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-slate-100"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={submitSearch} className="mt-6 flex gap-2">
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={language === "hi" ? "उत्पाद, ब्रांड, श्रेणी या मॉडल खोजें" : "Search by product, brand, category or model"} className="form-field" />
              <button className="button-primary shrink-0 px-5"><Search className="h-4 w-4" /> {t("Search")}</button>
            </form>
            <div className="mt-5 space-y-2">
              {results.map((product) => (
                <Link key={product.id} href={`/products/${product.slug}`} className="flex items-center gap-4 rounded-2xl border border-slate-100 p-3 transition hover:border-teal hover:bg-mist">
                  <Image src={product.images[0]?.url ?? "/images/placeholders/hardware.svg"} alt="" width={64} height={64} className="h-16 w-16 rounded-xl object-cover" />
                  <span className="flex-1">
                    <strong className="block text-navy">{language === "hi" && product.nameHi ? product.nameHi : product.name}</strong>
                    <small className="text-slate-500">{language === "hi" && product.categoryNameHi ? product.categoryNameHi : t(product.categoryName ?? "")} · {formatCurrency(product.discountedPrice ?? product.price)}</small>
                  </span>
                </Link>
              ))}
              {query && results.length === 0 ? <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">No suggestions yet. Press Search to view the complete results page.</p> : null}
            </div>
          </div>
        </div>
      ) : null}

      {collectionOpen ? (
        <div className="fixed inset-0 z-[70] bg-navy/65 backdrop-blur-sm" onMouseDown={() => setCollectionOpen(false)}>
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <p className="eyebrow">{language === "hi" ? "पसंदीदा उत्पाद" : "Saved products"}</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy">{t("Your wishlist")}</h2>
              </div>
              <button type="button" onClick={() => setCollectionOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-slate-100"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="grid min-h-72 place-items-center rounded-3xl bg-slate-50 p-8 text-center">
                  <div><ShoppingBag className="mx-auto h-10 w-10 text-teal" /><p className="mt-4 font-bold text-navy">{t("Your wishlist is empty.")}</p><p className="mt-2 text-sm text-slate-500">{language === "hi" ? "ब्राउज़ करते समय उत्पाद सहेजें और ज़रूरत के अनुसार कार्ट में जोड़ें।" : "Save products while browsing, then add the ones you need to your cart."}</p></div>
                </div>
              ) : items.map((item) => (
                <div key={item.slug} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
                  <Image src={item.image} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1"><p className="truncate font-bold text-navy">{language === "hi" && item.nameHi ? item.nameHi : item.name}</p><p className="text-xs text-slate-500">{formatCurrency(item.price)}</p></div>
                  <a href={`/products/${item.slug}`} className="text-xs font-bold text-teal">View</a>
                </div>
              ))}
            </div>
            {items.length > 0 ? (
              <div className="border-t border-slate-100 p-5">
                <a href={getWhatsAppUrl(settings.whatsapp, collectionMessage)} target="_blank" rel="noopener noreferrer" className="button-primary w-full"><MessageCircle className="h-4 w-4" /> Ask about saved products</a>
                <button type="button" onClick={() => { localStorage.removeItem("wishlist"); window.dispatchEvent(new CustomEvent("sandeep-collection-update")); }} className="mt-3 flex w-full items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /> Clear wishlist</button>
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </>
  );
}
