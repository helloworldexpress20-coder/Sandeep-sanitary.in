import { Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { MapCard } from "@/components/map-card";
import { SectionHeading } from "@/components/section-heading";
import { getSettings } from "@/lib/db";
import { getWhatsAppUrl } from "@/lib/utils";

export const metadata = {
  title: "Contact Sandeep Sanitary",
  description: "Call, WhatsApp or visit Sandeep Sanitary at Ichak More, Hazaribagh. Open 8:00 AM to 9:00 PM for sanitaryware, plumbing and home improvement enquiries."
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <>
      <section className="bg-navy py-24 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <SectionHeading eyebrow="Contact & store location" title="Let’s talk about your project." description="Visit the store, call directly, or send an enquiry. WhatsApp is available for quick product questions." light />
          <p className="mt-5 inline-flex rounded-full border border-white/15 bg-white/8 px-4 py-2 text-sm font-bold text-white/85">Store pickup only · Pay at shop · No delivery</p>
        </div>
      </section>
      <section className="bg-[#f5f8f8] py-20">
        <div className="page-container">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Phone, "Call now", settings.secondaryPhone ? `${settings.phone} · ${settings.secondaryPhone}` : settings.phone, `tel:+91${settings.phone}`],
              [MessageCircle, "WhatsApp us", settings.whatsapp, getWhatsAppUrl(settings.whatsapp, "Hello Sandeep Sanitary, I would like to enquire about your products.")],
              [MapPin, "Visit the store", settings.landmark, settings.mapsUrl],
              [Clock3, "Opening hours", settings.openingHours, "#contact-form"],
              ...(settings.email ? [[Mail, "Owner email", settings.email, `mailto:${settings.email}`] as const] : [])
            ].map(([Icon, label, value, href], index) => {
              const ContactIcon = Icon as typeof Phone;
              return (
                <a key={String(label)} href={String(href)} target={String(href).startsWith("http") ? "_blank" : undefined} rel={String(href).startsWith("http") ? "noopener noreferrer" : undefined} className="surface-card block p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-teal"><ContactIcon className="h-5 w-5" /></span>
                  <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-400">{String(label)}</p>
                  <p className="mt-2 font-bold leading-6 text-navy">{String(value)}</p>
                </a>
              );
            })}
          </div>
          <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_1fr]">
            <div id="contact-form">
              <SectionHeading eyebrow="Send an enquiry" title="Tell us what you need." description="The store receives your enquiry through a secure form workflow. You can also continue directly on WhatsApp." />
              <div className="mt-8"><ContactForm /></div>
            </div>
            <div>
              <MapCard settings={settings} />
              <div className="surface-card mt-5 p-6">
                <p className="flex items-start gap-3 text-sm leading-7 text-slate-600"><Mail className="mt-1 h-4 w-4 shrink-0 text-teal" /> Email the owner at <a className="font-bold text-teal hover:underline" href={`mailto:${settings.email}`}>{settings.email}</a>.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
