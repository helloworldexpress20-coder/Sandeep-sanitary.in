"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, MapPin, MessageCircle, Store } from "lucide-react";
import { useRef } from "react";
import { AnimatedWords } from "@/components/animated-words";
import { getWhatsAppUrl } from "@/lib/utils";
import type { Settings } from "@/lib/types";
import { useLanguage } from "@/components/language-provider";

export function Hero({ settings }: { settings: Settings }) {
  const { language } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reducedMotion ? "0%" : "14%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reducedMotion ? "0%" : "18%"]);
  const defaultHeadline = "Transform Your Home with Quality Sanitary Products.";
  const hindiHeadline = settings.heroHeadlineHi || "गुणवत्तापूर्ण सैनिटरी उत्पादों से घर को बेहतर बनाएं।";
  const englishHeadline = settings.heroHeadline || defaultHeadline;

  return (
    <section ref={sectionRef} className="relative min-h-[780px] overflow-hidden bg-navy text-white lg:min-h-[calc(100vh-112px)]">
      <motion.div style={{ y: imageY }} className="absolute inset-0">
        <Image
          src={settings.heroBannerImage || "/images/hero-showroom.jpg"}
          alt="Sandeep Sanitary storefront and showroom photograph"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/82 to-navy/16" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-transparent to-navy/35" />
      <div className="grid-lines absolute inset-0 opacity-25" />
      <motion.div style={{ y: contentY }} className="page-container relative flex min-h-[780px] items-center py-20 lg:min-h-[calc(100vh-112px)]">
        <div className="max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white/85 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-teal-bright" />
            Ichak More · Hazaribagh · Jharkhand
          </motion.div>
          <h1 className="display-title mt-7 text-[clamp(3.25rem,7.8vw,7.25rem)]">
            {language === "hi" ? (
              <AnimatedWords text={hindiHeadline} className="block text-white" delay={0.25} />
            ) : englishHeadline === defaultHeadline ? (
              <>
                <AnimatedWords text="Transform Your Home" className="block text-white" delay={0.25} />
                <AnimatedWords text="with Quality Sanitary" className="block gradient-text" delay={0.48} />
                <AnimatedWords text="Products." className="block text-white" delay={0.7} />
              </>
            ) : (
              <AnimatedWords text={englishHeadline} className="block text-white" delay={0.25} />
            )}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 1.05 }}
            className="mt-7 max-w-2xl text-lg leading-9 text-white/78"
          >
            {language === "hi"
              ? settings.heroSubtitleHi
              : settings.heroSubtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 1.23 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link href="/products" className="button-primary">{language === "hi" ? "उत्पाद देखें" : "Explore Products"} <ArrowDown className="h-4 w-4" /></Link>
            <a href={getWhatsAppUrl(settings.whatsapp, "Hello Sandeep Sanitary, I would like to enquire about your products.")} target="_blank" rel="noopener noreferrer" className="button-secondary">
              <MessageCircle className="h-4 w-4" /> {language === "hi" ? "व्हाट्सऐप पर संपर्क करें" : "Contact on WhatsApp"}
            </a>
            <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="button-ghost"><Store className="h-4 w-4" /> {language === "hi" ? "दुकान पर आएँ" : "Visit Our Store"}</a>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 1.48 }}
            className="mt-12 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-3"
          >
            <div className="glass-panel rounded-2xl p-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-bright">Store hours</p><p className="mt-2 font-bold">{settings.openingHours}</p></div>
            <div className="glass-panel rounded-2xl p-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-bright">Categories</p><p className="mt-2 font-bold">Sanitary to home improvement</p></div>
            <div className="glass-panel rounded-2xl p-4 sm:col-span-1 col-span-2"><p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-bright">Location</p><p className="mt-2 flex items-center gap-2 font-bold"><MapPin className="h-4 w-4 text-teal-bright" /> Opposite Shiv Mandir</p></div>
          </motion.div>
        </div>
      </motion.div>
      <motion.a
        href="#featured-categories"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7 }}
        className="absolute bottom-7 right-8 hidden items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-white/55 transition hover:text-white lg:flex"
      >
        Scroll to explore <span className="grid h-11 w-11 place-items-center rounded-full border border-white/20"><ArrowDown className="h-4 w-4 animate-bounce" /></span>
      </motion.a>
    </section>
  );
}
