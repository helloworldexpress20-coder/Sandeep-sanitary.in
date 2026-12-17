import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, Calculator, CheckCircle2, Lightbulb, MessageCircle, Ruler, ShoppingBag } from "lucide-react";
import { ProductGrid } from "@/components/product-grid";
import { Reveal } from "@/components/reveal";
import { SampleNotice } from "@/components/sample-notice";
import { SectionHeading } from "@/components/section-heading";
import { getProducts, getSettings } from "@/lib/db";
import { getWhatsAppUrl } from "@/lib/utils";

export const metadata = {
  title: "Price Guide & Buying Tutorials",
  description: "Browse owner-supplied sanitaryware and bathroom fitting price guides, plus practical buying tutorials for taps, basins, showers, plumbing and water storage."
};

const guides = [
  {
    icon: Ruler,
    title: "Measure before you buy",
    text: "Check the basin, wall, counter and plumbing-point dimensions before selecting a tap, toilet, shower or accessory."
  },
  {
    icon: Calculator,
    title: "Compare the complete setup",
    text: "Consider the fitting, trap, connector, valve and installation requirements together rather than comparing one item in isolation."
  },
  {
    icon: Lightbulb,
    title: "Confirm finish and compatibility",
    text: "Match the finish, connection size, water pressure and available space with the product you plan to install."
  }
];

export default async function PriceGuidePage() {
  const [settings, products] = await Promise.all([
    getSettings(),
    getProducts({ search: "PRICE-", sort: "price-low", limit: 100 })
  ]);
  const guideImages = [
    ["/images/owner/price-guide-cp-fittings.jpg", "CP bathroom fittings price guide"],
    ["/images/owner/price-guide-jaquar.jpg", "Jaquar sanitary fittings price guide"],
    ["/images/owner/price-guide-accessories.jpg", "Bathroom accessories price guide"],
    ["/images/owner/price-guide-cp-part-2.jpg", "CP fittings accessories price guide"],
    ["/images/owner/price-guide-cp-part-3.jpg", "CP fittings price guide part three"],
    ["/images/owner/price-guide-cp-part-4.jpg", "CP fittings price guide part four"],
    ["/images/owner/price-guide-brands.jpg", "Bathroom fittings brands and price guide"]
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-navy py-24 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <SectionHeading
            eyebrow="Owner price guide"
            title="Clear prices. Practical buying tutorials."
            description="Browse the supplied sanitaryware and bathroom-fitting price guides, then use the short tutorials to plan a better purchase. Prices are displayed as provided and should be confirmed with the store."
            light
          />
          <Reveal className="mt-8 flex flex-wrap gap-3">
            <a href={getWhatsAppUrl(settings.whatsapp, "Hello Sandeep Sanitary, I would like to confirm the latest product prices.")} target="_blank" rel="noopener noreferrer" className="button-primary"><MessageCircle className="h-4 w-4" /> Confirm current price</a>
            <Link href="/products" className="button-ghost"><ShoppingBag className="h-4 w-4" /> Browse product catalogue</Link>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#f5f8f8] py-20">
        <div className="page-container">
          <SectionHeading eyebrow="Price listings" title="Sanitary products with visible pricing." description="These records were transcribed from owner-supplied price-guide photographs. Stock, availability and final pricing still need to be confirmed with Sandeep Sanitary." />
          <Reveal className="mt-8"><SampleNotice /></Reveal>
          <div className="mt-8"><ProductGrid products={products} emptyMessage="No price-guide products are available yet." /></div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="page-container">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading eyebrow="Buying tutorials" title="A little planning goes a long way." description="Use these simple guides before visiting the store or sending a WhatsApp enquiry." />
            <Reveal><Link href="/contact" className="button-secondary">Ask a product question <ArrowRight className="h-4 w-4" /></Link></Reveal>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {guides.map((guide, index) => {
              const GuideIcon = guide.icon;
              return (
                <Reveal key={guide.title} delay={index * 0.08}>
                  <div className="surface-card h-full p-7">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mist text-teal"><GuideIcon className="h-5 w-5" /></span>
                    <h2 className="mt-6 font-display text-2xl font-bold text-navy">{guide.title}</h2>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{guide.text}</p>
                    <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-teal"><BookOpenCheck className="h-4 w-4" /> Tutorial {index + 1}</div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-sand py-20">
        <div className="page-container">
          <SectionHeading eyebrow="Supplied price sheets" title="The original guides, kept in view." description="Use these owner-supplied images as a reference. Tap a guide to view the original listing at a larger size." align="center" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {guideImages.map(([src, alt], index) => (
              <Reveal key={src} delay={index * 0.05}>
                <a href={src} target="_blank" rel="noopener noreferrer" className="image-frame block border border-slate-200 bg-white">
                  <Image src={src} alt={alt} width={900} height={1200} className="h-auto w-full object-contain" />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy py-20 text-white">
        <div className="page-container flex flex-col items-center gap-6 text-center">
          <CheckCircle2 className="h-12 w-12 text-teal-bright" />
          <SectionHeading eyebrow="Need a final check?" title="Confirm availability, size and current price with the store." description="Send the product name or price-guide reference on WhatsApp and Sandeep Sanitary can help you check the right option." light />
          <Reveal className="flex flex-wrap justify-center gap-3">
            <a href={getWhatsAppUrl(settings.whatsapp, "Hello Sandeep Sanitary, please help me confirm the product price and availability.")} target="_blank" rel="noopener noreferrer" className="button-primary"><MessageCircle className="h-4 w-4" /> WhatsApp Sandeep Sanitary</a>
            <a href={`tel:+91${settings.phone}`} className="button-ghost">Call {settings.phone}</a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
