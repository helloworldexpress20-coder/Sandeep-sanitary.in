import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Clock3,
  Handshake,
  MapPin,
  MessageCircle,
  PackageCheck,
  Paintbrush,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench
} from "lucide-react";
import { CategoryCard } from "@/components/category-card";
import { ProductGrid } from "@/components/product-grid";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SampleNotice } from "@/components/sample-notice";
import type { Brand, Category, Product, Settings } from "@/lib/types";
import { getWhatsAppUrl } from "@/lib/utils";

const reasons = [
  [Sparkles, "Wide Product Selection", "Sanitaryware, bathroom fittings, plumbing, paints, lighting and practical home-improvement categories."],
  [ShieldCheck, "Quality-Focused Products", "A carefully managed catalogue where verified product information replaces demo content over time."],
  [MessageCircle, "Helpful Customer Support", "Ask questions directly by phone, WhatsApp or the website enquiry form."],
  [MapPin, "Convenient Store Location", "Visit Sandeep Sanitary at Ichak More, opposite Shiv Mandir in Hazaribagh."],
  [BadgeCheck, "Competitive Pricing", "Request current pricing and available options for the products you need."],
  [Handshake, "Direct WhatsApp Enquiries", "Prepare a structured product enquiry and continue the conversation on WhatsApp."]
];

export function HomeCategories({ categories }: { categories: Category[] }) {
  return (
    <section id="featured-categories" className="bg-white py-24">
      <div className="page-container">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow="Explore the range" title="Everything your home needs, in one place." description="Browse practical product families and contact the store for verified availability, brands, specifications and pricing." />
          <Reveal><Link href="/categories" className="button-secondary shrink-0">View all categories <ArrowRight className="h-4 w-4" /></Link></Reveal>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((category, index) => <CategoryCard key={category.id} category={category} index={index} compact />)}
        </div>
      </div>
    </section>
  );
}

export function HomeProducts({ products, settings }: { products: Product[]; settings: Settings }) {
  return (
    <section className="bg-[#f4f8f8] py-24">
      <div className="page-container">
        <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionHeading eyebrow="Catalogue preview" title="A clearer way to explore products." description="The current entries are demonstration records until Sandeep Sanitary adds verified inventory and photography through the secure admin dashboard." />
          <Reveal className="flex flex-wrap gap-3">
            <Link href="/products" className="button-primary">Explore collection <ArrowRight className="h-4 w-4" /></Link>
            <a href={getWhatsAppUrl(settings.whatsapp, "Hello Sandeep Sanitary, please help me find a product.")} target="_blank" rel="noopener noreferrer" className="button-secondary"><MessageCircle className="h-4 w-4" /> Ask for help</a>
          </Reveal>
        </div>
        <Reveal className="mt-8"><SampleNotice /></Reveal>
        <div className="mt-8"><ProductGrid products={products} /></div>
      </div>
    </section>
  );
}

export function NewArrivals({ products }: { products: Product[] }) {
  return (
    <section className="bg-white py-20">
      <div className="page-container">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow="New arrivals" title="Recently added to the catalogue." description="New products appear here as Sandeep Sanitary updates the catalogue." />
          <Reveal><Link href="/products?sort=newest" className="button-secondary">See new products <ArrowRight className="h-4 w-4" /></Link></Reveal>
        </div>
        <div className="mt-9"><ProductGrid products={products} emptyMessage="New product listings will appear here." /></div>
      </div>
    </section>
  );
}

export function BestSellers({ products }: { products: Product[] }) {
  return (
    <section className="bg-[#f4f8f8] py-20">
      <div className="page-container">
        <SectionHeading eyebrow="Best sellers" title="Based on completed store pickups." description="Best sellers are calculated from orders marked Picked Up in the owner dashboard." />
        {products.length ? (
          <div className="mt-9"><ProductGrid products={products} /></div>
        ) : (
          <Reveal className="surface-card mt-8 flex flex-col items-center gap-4 p-10 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mist text-teal"><PackageCheck className="h-5 w-5" /></span>
            <h2 className="font-display text-2xl font-bold text-navy">Completed pickup orders will build this list.</h2>
            <p className="max-w-xl text-sm leading-7 text-slate-500">No best-selling claim is shown until actual pickup history is available.</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function VerifiedBrands({ brands }: { brands: Brand[] }) {
  return (
    <section className="bg-white py-16">
      <div className="page-container">
        <SectionHeading eyebrow="Available brands" title="Only store-verified brands are listed." />
        {brands.length ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {brands.map((brand) => <span key={brand.id} className="rounded-full border border-slate-200 px-5 py-3 text-sm font-extrabold text-navy">{brand.name}</span>)}
          </div>
        ) : (
          <p className="mt-5 text-sm text-slate-500">Verified brand names appear here after the owner adds them to the dashboard.</p>
        )}
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-navy py-24 text-white">
      <div className="grid-lines absolute inset-0 opacity-40" />
      <div className="page-container relative">
        <SectionHeading eyebrow="Why choose us" title="A local shopping experience with room to grow." description="Clear information, useful enquiry tools and a broad range of home improvement categories help customers shop with confidence." light />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map(([Icon, title, description], index) => {
            const ReasonIcon = Icon as typeof Sparkles;
            return (
              <Reveal key={String(title)} delay={index * 0.07}>
                <div className="glass-panel h-full rounded-3xl p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-bright text-navy"><ReasonIcon className="h-5 w-5" /></span>
                  <h3 className="mt-6 font-display text-xl font-bold">{String(title)}</h3>
                  <p className="mt-3 text-sm leading-7 text-white/62">{String(description)}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function StorePreview({ settings }: { settings: Settings }) {
  return (
    <section id="our-store" className="overflow-hidden bg-white py-24">
      <div className="page-container grid items-center gap-12 lg:grid-cols-2">
        <Reveal direction="left">
          <div className="relative">
            <div className="image-frame aspect-[4/5]">
              <Image src={settings.heroBannerImage || "/images/owner/shop-owner-interior.jpg"} alt="Sandeep Sanitary owner-supplied shop photograph" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <div className="glass-panel absolute bottom-5 left-5 right-5 rounded-3xl bg-navy/85 p-5 text-white">
              <div className="flex items-center gap-3">
                <Camera className="h-8 w-8 text-teal-bright" />
                <div><p className="font-bold">Owner supplied shop photography</p><p className="mt-1 text-xs text-white/60">Browse the real exterior, store shelves, paint section and sanitaryware photos in the gallery.</p></div>
              </div>
            </div>
          </div>
        </Reveal>
        <div>
          <SectionHeading eyebrow="Our store" title={settings.aboutTitle} titleHi={settings.aboutTitleHi} description={settings.aboutBody} descriptionHi={settings.aboutBodyHi} />
          <div className="mt-8 space-y-5">
            {[["Store address", settings.address], ["Opening hours", settings.openingHours], ["Landmark", settings.landmark]].map(([label, value], index) => (
              <Reveal key={label} delay={index * 0.08}>
                <div className="flex gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-teal"><MapPin className="h-4 w-4" /></span>
                  <div><p className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-400">{label}</p><p className="mt-1 font-bold text-navy">{value}</p></div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-8 flex flex-wrap gap-3">
            <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="button-primary"><MapPin className="h-4 w-4" /> Get directions</a>
            <Link href="/about" className="button-secondary">Discover our store <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function AuthenticitySection() {
  return (
    <section className="bg-sand py-24">
      <div className="page-container">
        <SectionHeading eyebrow="Real work. Real feedback." title="Customer projects and reviews stay genuine." description="This website does not fabricate customer identities, installation claims, project photographs, reviews or ratings. Approved customer content will appear here." align="center" />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <div className="surface-card overflow-hidden">
              <div className="grid-lines relative min-h-80 bg-navy p-8 text-white">
                <div className="absolute right-8 top-8 h-24 w-24 rounded-full border border-teal-bright/25" />
                <Camera className="h-11 w-11 text-teal-bright" />
                <p className="mt-16 text-xs font-bold uppercase tracking-[0.18em] text-teal-bright">Our customer projects</p>
                <h3 className="display-title mt-4 text-4xl">Genuine project stories will be published here.</h3>
                <Link href="/projects" className="button-ghost mt-8">View project gallery</Link>
              </div>
              <div className="p-6"><p className="text-sm leading-7 text-slate-600">Upload completed bathroom, plumbing, paint and home-improvement project photographs through the admin dashboard after receiving customer permission.</p></div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="surface-card overflow-hidden">
              <div className="relative min-h-80 bg-white p-8">
                <div className="absolute inset-x-8 top-12 h-40 rounded-full bg-mist blur-3xl" />
                <Star className="relative h-11 w-11 fill-amber-400 text-amber-400" />
                <p className="relative mt-16 text-xs font-bold uppercase tracking-[0.18em] text-teal">Customer reviews</p>
                <h3 className="display-title relative mt-4 text-4xl text-navy">No fake testimonials. Only approved customer feedback.</h3>
                <Link href="/reviews" className="button-primary mt-8">Share your experience</Link>
              </div>
              <div className="border-t border-slate-100 p-6"><p className="text-sm leading-7 text-slate-600">Review submissions are held for moderation. Verified-purchase labels are reserved for genuinely verified transactions.</p></div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function ServiceStrip() {
  const items = [
    [Wrench, "Plumbing essentials"],
    [Paintbrush, "Paints & finishes"],
    [SearchCheck, "Product search"],
    [Clock3, "Open 8 AM–9 PM"],
    [BadgeCheck, "Editable verified details"],
    [MessageCircle, "WhatsApp enquiries"]
  ];
  return (
    <div className="overflow-hidden border-y border-white/10 bg-teal py-5 text-white">
      <div className="marquee-track">
        {[...items, ...items].map(([Icon, label], index) => {
          const ItemIcon = Icon as typeof Wrench;
          return <div key={`${String(label)}-${index}`} className="flex items-center gap-3 px-8"><ItemIcon className="h-5 w-5 text-teal-bright" /><span className="text-sm font-extrabold uppercase tracking-[0.16em]">{String(label)}</span></div>;
        })}
      </div>
    </div>
  );
}
