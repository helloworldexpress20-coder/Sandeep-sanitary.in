import Image from "next/image";
import Link from "next/link";
import { Clock3, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { getSettings } from "@/lib/db";
import { LocalizedText } from "@/components/localized-text";

const footerLinks = [
  ["Products", "/products"],
  ["Categories", "/categories"],
  ["Price Guide", "/price-guide"],
  ["Shop Gallery", "/gallery"],
  ["Customer Projects", "/projects"],
  ["Customer Reviews", "/reviews"],
  ["About Us", "/about"],
  ["Contact", "/contact"],
  ["Privacy Policy", "/privacy"],
  ["Terms", "/terms"]
];

export async function Footer() {
  const settings = await getSettings();
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div className="grid-lines absolute inset-0 opacity-50" />
      <div className="page-container relative py-16">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr_0.85fr]">
          <div>
            <Image src="/logo.svg" alt="Sandeep Sanitary logo" width={220} height={64} className="h-auto w-52 rounded-2xl bg-white p-2" />
            <p className="mt-6 max-w-lg text-base leading-8 text-white/65"><LocalizedText english={settings.tagline} hindi={settings.taglineHi} /></p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`tel:+91${settings.phone}`} className="button-primary"><Phone className="h-4 w-4" /> Call {settings.phone}</a>
              <Link href="/contact" className="button-ghost">Send an enquiry</Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-teal-bright">Explore</p>
            <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 text-sm text-white/70">
              {footerLinks.map(([label, href]) => (
                <Link key={href} href={href} className="transition hover:text-white">{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-teal-bright">Visit the store</p>
            <div className="mt-5 space-y-5 text-sm text-white/70">
              <p className="flex gap-3"><MapPin className="mt-1 h-4 w-4 shrink-0 text-teal-bright" /> {settings.address}</p>
              <p className="flex gap-3"><Clock3 className="mt-1 h-4 w-4 shrink-0 text-teal-bright" /> {settings.openingHours}</p>
              {settings.email ? <a href={`mailto:${settings.email}`} className="flex gap-3 transition hover:text-white"><Mail className="mt-1 h-4 w-4 shrink-0 text-teal-bright" /> {settings.email}</a> : null}
              <p className="flex gap-3"><ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-teal-bright" /> Store pickup only · Pay at shop · No home delivery or shipping.</p>
              <p className="flex gap-3"><ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-teal-bright" /> Please verify product availability, pricing and warranty details directly with the store.</p>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <p>Ichak More · Hazaribagh · Jharkhand</p>
        </div>
      </div>
    </footer>
  );
}
