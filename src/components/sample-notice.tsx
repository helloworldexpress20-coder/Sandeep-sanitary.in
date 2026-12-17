"use client";

import { BadgeInfo } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

export function SampleNotice({ compact = false }: { compact?: boolean }) {
  const { language } = useLanguage();
  return (
    <div className={`flex items-start gap-3 border border-amber-200 bg-amber-50 text-amber-900 ${compact ? "rounded-xl p-3 text-xs" : "rounded-2xl p-4 text-sm"}`}>
      <BadgeInfo className="mt-0.5 h-4 w-4 shrink-0" />
      {language === "hi" ? (
        <p><strong>डेमो कैटलॉग सूचना:</strong> उत्पादों के नाम, कीमत और जानकारी संपादन योग्य हैं। मालिक द्वारा दी गई मूल्य सूची के उत्पाद अलग से दिखाए गए हैं; खरीद से पहले स्टॉक और अंतिम कीमत Sandeep Sanitary से पक्की करें।</p>
      ) : (
        <p><strong>Demo catalogue notice:</strong> product names, prices and specifications are editable catalogue records. Owner-supplied price-guide entries are marked clearly; verify stock, availability and final price with Sandeep Sanitary before purchase.</p>
      )}
    </div>
  );
}
