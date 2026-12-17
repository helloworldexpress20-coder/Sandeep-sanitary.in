import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Box, CheckCircle2, MessageCircle, PackageCheck, Ruler, ShieldCheck } from "lucide-react";
import { ProductDetailActions } from "@/components/product-detail-actions";
import { ProductGallery } from "@/components/product-gallery";
import { ProductGrid } from "@/components/product-grid";
import { SampleNotice } from "@/components/sample-notice";
import { SectionHeading } from "@/components/section-heading";
import { Reveal } from "@/components/reveal";
import { ReviewForm, ReviewList } from "@/components/review-content";
import { LocalizedText } from "@/components/localized-text";
import { getProductBySlug, getProductReviews, getProducts, getSettings } from "@/lib/db";
import { absoluteUrl, formatCurrency, stockLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description: product.description, images: [product.images[0]?.url ?? "/images/placeholders/hardware.svg"] }
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [settings, relatedProducts, reviews] = await Promise.all([
    getSettings(),
    getProducts({ category: product.categorySlug, limit: 4 }),
    getProductReviews(product.slug)
  ]);
  const related = relatedProducts.filter((item) => item.id !== product.id).slice(0, 3);
  const productData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.model,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.discountedPrice ?? product.price ?? undefined,
      availability: product.stockStatus === "available" ? "https://schema.org/InStock" : "https://schema.org/PreOrder"
    }
  };

  return (
    <div className="bg-[#f5f8f8] pb-24">
      <section className="bg-white pb-14 pt-10">
        <div className="page-container">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400">
            <Link href="/">Home</Link><span>/</span><Link href="/products">Products</Link><span>/</span>
            {product.categorySlug ? <><Link href={`/categories/${product.categorySlug}`}>{product.categoryName}</Link><span>/</span></> : null}
            <span className="text-navy">{product.name}</span>
          </nav>
          <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <ProductGallery images={product.images} productName={product.name} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {product.isSample ? <span className="status-pill warning">{product.model.startsWith("PRICE-") ? "Owner price guide" : "Sample product record"}</span> : <span className="status-pill success">Verified product</span>}
                <span className="status-pill neutral"><LocalizedText english={stockLabel(product.stockStatus)} hindi={product.stockStatus === "available" ? "उपलब्ध" : product.stockStatus === "out_of_stock" ? "स्टॉक में नहीं" : product.stockStatus === "discontinued" ? "बंद किया गया" : "उपलब्धता पूछें"} /></span>
              </div>
              <p className="eyebrow mt-6">{product.categoryName ?? "Product"}</p>
              <h1 className="display-title mt-4 text-4xl text-navy sm:text-5xl"><LocalizedText english={product.name} hindi={product.nameHi} /></h1>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
                <p className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-teal" /> {product.brand || "Brand not specified"}</p>
                <p className="flex items-center gap-2"><Box className="h-4 w-4 text-teal" /> Model: {product.model || "Not specified"}</p>
              </div>
              <div className="mt-7 rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-400">Displayed price</p>
                <p className="mt-2 text-3xl font-extrabold text-navy">{formatCurrency(product.discountedPrice ?? product.price)}</p>
                {product.discountedPrice !== null && product.price !== null ? <p className="mt-2 text-sm text-slate-500">Regular sample price: <del>{formatCurrency(product.price)}</del></p> : null}
                <p className="mt-3 text-xs leading-5 text-slate-500">Price and availability must be confirmed with the store. Product information is editable through the admin dashboard.</p>
              </div>
              <div className="mt-6"><ProductDetailActions product={product} settings={settings} productUrl={absoluteUrl(`/products/${product.slug}`)} /></div>
              <div className="mt-7 rounded-2xl border border-teal-100 bg-mist p-4 text-sm leading-6 text-teal">
                <strong className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Purchase with confidence:</strong>
                <span className="mt-1 block">Please verify brand, model, warranty, stock, installation requirements and final price directly with Sandeep Sanitary.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="page-container grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-8">
            <Reveal className="surface-card p-7">
              <h2 className="font-display text-2xl font-bold text-navy">Product description</h2>
              <p className="mt-4 text-base leading-8 text-slate-600"><LocalizedText english={product.description} hindi={product.descriptionHi} /></p>
            </Reveal>
            <Reveal className="surface-card p-7">
              <h2 className="font-display text-2xl font-bold text-navy">Specifications</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">{key}</p><p className="mt-1 font-bold text-navy">{value}</p></div>
                ))}
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-navy"><Ruler className="h-4 w-4 text-teal" /> Available sizes</p>
                  <p className="mt-2 text-sm text-slate-500">{product.sizes.length ? product.sizes.join(", ") : "Admin can add verified sizes."}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-navy"><CheckCircle2 className="h-4 w-4 text-teal" /> Available colours</p>
                  <p className="mt-2 text-sm text-slate-500">{product.colors.length ? product.colors.join(", ") : "Admin can add verified colours."}</p>
                </div>
              </div>
            </Reveal>
            <SampleNotice />
          </div>
          <Reveal className="surface-card h-fit overflow-hidden">
            <div className="bg-navy p-6 text-white">
              <MessageCircle className="h-9 w-9 text-teal-bright" />
              <h2 className="mt-5 font-display text-2xl font-bold">Need help choosing?</h2>
              <p className="mt-3 text-sm leading-7 text-white/65">Share your requirements or product link and the store can confirm suitable options.</p>
            </div>
            <div className="space-y-3 p-6">
              <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="button-secondary w-full">Visit Ichak More store</a>
              <a href={`tel:+91${settings.phone}`} className="button-primary w-full">Call {settings.phone}</a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-sand py-20">
        <div className="page-container grid items-start gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <SectionHeading eyebrow="Product reviews" title={`Customer feedback for ${product.name}.`} description="Only approved customer reviews appear here. Verified purchase labels are added only after the store confirms the purchase." />
            <div className="mt-7"><ReviewList reviews={reviews} /></div>
          </div>
          <ReviewForm productSlug={product.slug} />
        </div>
      </section>

      {related.length ? (
        <section className="bg-white py-24">
          <div className="page-container">
            <SectionHeading eyebrow="Related products" title="Related products & frequently bought together." />
            <div className="mt-10"><ProductGrid products={related} /></div>
          </div>
        </section>
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productData) }} />
    </div>
  );
}
