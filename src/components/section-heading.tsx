"use client";

import { AnimatedWords } from "@/components/animated-words";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/components/language-provider";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  titleHi?: string;
  description?: string;
  descriptionHi?: string;
  align?: "left" | "center";
  light?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  titleHi,
  description,
  descriptionHi,
  align = "left",
  light = false
}: SectionHeadingProps) {
  const { language, t } = useLanguage();
  return (
    <Reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <div className={`eyebrow ${align === "center" ? "justify-center" : ""} ${light ? "text-teal-bright" : ""}`}>
        {t(eyebrow)}
      </div>
      <AnimatedWords
        text={language === "hi" && titleHi ? titleHi : t(title)}
        className={`display-title mt-4 text-4xl sm:text-5xl lg:text-6xl ${light ? "text-white" : "text-navy"}`}
        delay={0.08}
      />
      {description ? (
        <p className={`mt-5 text-base leading-8 sm:text-lg ${light ? "text-white/70" : "text-slate-600"}`}>
          {language === "hi" && descriptionHi ? descriptionHi : t(description)}
        </p>
      ) : null}
    </Reveal>
  );
}
