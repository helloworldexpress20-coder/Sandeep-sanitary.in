import { ExternalLink, MapPin, Navigation } from "lucide-react";
import type { Settings } from "@/lib/types";

export function MapCard({ settings, compact = false }: { settings: Settings; compact?: boolean }) {
  return (
    <div className="surface-card overflow-hidden">
      <div className={`relative ${compact ? "h-[360px]" : "h-[500px]"}`}>
        <iframe
          title="Approximate map view for Sandeep Sanitary at Ichak More, Hazaribagh"
          src="https://www.google.com/maps?q=Ichak%20More%2C%20Hazaribagh%2C%20Jharkhand%2C%20India&z=15&output=embed"
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <div className="pointer-events-none absolute left-4 top-4 rounded-2xl bg-white/95 px-4 py-3 shadow-lg">
          <p className="flex items-center gap-2 text-sm font-extrabold text-navy"><MapPin className="h-4 w-4 text-teal" /> Sandeep Sanitary</p>
          <p className="mt-1 text-xs text-slate-500">{settings.landmark}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 p-5">
        <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="button-primary"><Navigation className="h-4 w-4" /> Get directions</a>
        <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer" className="button-secondary"><ExternalLink className="h-4 w-4" /> Open in Google Maps</a>
      </div>
    </div>
  );
}
