"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language-provider";
import { Reveal } from "@/components/reveal";
import type { Settings } from "@/lib/types";

export function OfferBanner({ settings }: { settings: Settings }) {
  const { language, t } = useLanguage();
  if (!settings.offerEnabled) return null;
  const title = language === "hi" && settings.offerTitleHi ? settings.offerTitleHi : t(settings.offerTitle);
  const body = language === "hi" && settings.offerBodyHi ? settings.offerBodyHi : t(settings.offerBody);
  return (
    <section className="bg-teal-bright py-5 text-navy">
      <div className="page-container flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal">{language === "hi" ? "दुकान का ऑफ़र" : "Current store offer"}</p>
          <h2 className="mt-1 font-display text-xl font-bold">{title}</h2>
          <p className="mt-1 text-sm text-navy/70">{body}</p>
        </div>
        <Reveal><Link href={settings.offerLink || "/contact"} className="button-secondary shrink-0">{language === "hi" ? "ऑफ़र के बारे में पूछें" : "Ask about the offer"}</Link></Reveal>
      </div>
    </section>
  );
}
