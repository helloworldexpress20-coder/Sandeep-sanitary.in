import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock3, Handshake, MapPin, MessageCircle, PackageSearch, Store, Wrench } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { MapCard } from "@/components/map-card";
import { getSettings } from "@/lib/db";

export const metadata = {
  title: "About Sandeep Sanitary",
  description: "Learn about Sandeep Sanitary, a local sanitaryware, plumbing, bathroom fittings, paints and home improvement store at Ichak More, Hazaribagh."
};

export default async function AboutPage() {
  const settings = await getSettings();
  const pillars = [
    [PackageSearch, "Our Product Range", "Sanitaryware, bathroom fittings, plumbing materials, water storage, paints, lighting and related home-improvement categories."],
    [BadgeCheck, "Our Commitment to Quality", "Verified information should replace sample content as the owner adds current products, brands and specifications."],
    [Handshake, "Our Customer Service", "Customers can enquire by phone, WhatsApp, website form or by visiting the store."],
    [Store, "Why Visit Us", "Explore product categories at a convenient local store at Ichak More, opposite Shiv Mandir."]
  ];
  return (
    <>
      <section className="relative overflow-hidden bg-navy py-24 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <SectionHeading eyebrow="About Sandeep Sanitary" title={settings.aboutTitle} titleHi={settings.aboutTitleHi} description={settings.aboutBody} descriptionHi={settings.aboutBodyHi} light />
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/products" className="button-primary">Explore products <ArrowRight className="h-4 w-4" /></Link>
            <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="button-ghost"><MapPin className="h-4 w-4" /> Visit our store</a>
          </div>
        </div>
      </section>
      <section className="bg-white py-24">
        <div className="page-container grid items-center gap-12 lg:grid-cols-2">
          <Reveal direction="left">
            <div className="image-frame relative aspect-[4/3]">
              <Image src={settings.heroBannerImage || "/images/owner/shop-owner-interior.jpg"} alt="Sandeep Sanitary owner-supplied shop photograph" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              <div className="absolute bottom-4 left-4 rounded-2xl bg-white/92 px-4 py-3 text-xs font-bold text-navy">Owner supplied store photo</div>
            </div>
          </Reveal>
          <div>
            <SectionHeading eyebrow="Our story" title="A local store focused on practical home needs." description="Sandeep Sanitary is positioned as a convenient destination for customers planning bathrooms, plumbing work, painting, lighting and broader home improvement. The website provides clear category discovery while the store team confirms product-level details." />
            <div className="mt-7 rounded-2xl border border-teal-100 bg-mist p-5 text-sm leading-7 text-teal">
              This website does not invent an establishment year, certifications, awards, brand authorisations or warranties. Those details can be added only when owner-verified.
            </div>
          </div>
        </div>
      </section>
      <section className="bg-[#f5f8f8] py-24">
        <div className="page-container">
          <SectionHeading eyebrow="What matters" title="A clear, helpful and quality-focused experience." align="center" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {pillars.map(([Icon, title, description], index) => {
              const PillarIcon = Icon as typeof Wrench;
              return (
                <Reveal key={String(title)} delay={index * 0.08}>
                  <div className="surface-card h-full p-7">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-teal-bright"><PillarIcon className="h-5 w-5" /></span>
                    <h3 className="mt-6 font-display text-2xl font-bold text-navy">{String(title)}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{String(description)}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
      <section className="bg-white py-24">
        <div className="page-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Our location" title="Easy to find at Ichak More." description={`${settings.address} Store hours: ${settings.openingHours}.`} />
            <div className="mt-7 space-y-3">
              <p className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-navy"><Clock3 className="h-4 w-4 text-teal" /> {settings.openingHours}</p>
              <p className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-navy"><MessageCircle className="h-4 w-4 text-teal" /> WhatsApp enquiries accepted</p>
              <p className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-navy"><Store className="h-4 w-4 text-teal" /> Store pickup only · Pay at shop · No shipping</p>
              {settings.email ? <a href={`mailto:${settings.email}`} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-navy transition hover:text-teal"><MessageCircle className="h-4 w-4 text-teal" /> {settings.email}</a> : null}
            </div>
          </div>
          <MapCard settings={settings} compact />
        </div>
      </section>
    </>
  );
}
