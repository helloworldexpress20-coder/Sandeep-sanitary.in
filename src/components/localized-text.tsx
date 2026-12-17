"use client";

import { useLanguage } from "@/components/language-provider";

export function LocalizedText({ english, hindi = "", className = "" }: { english: string; hindi?: string; className?: string }) {
  const { language } = useLanguage();
  return <span className={className}>{language === "hi" && hindi ? hindi : english}</span>;
}
