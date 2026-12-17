"use client";

import { Building2, CheckCircle2, MapPin, MessageCircle, Phone, Search } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Settings } from "@/lib/types";
import { AdminCard, AdminPageHeader, ImageUploader, SaveButton } from "@/components/admin/admin-ui";

const emptySettings: Settings = {
  businessName: "",
  tagline: "",
  taglineHi: "",
  heroHeadline: "",
  heroHeadlineHi: "",
  heroSubtitle: "",
  heroSubtitleHi: "",
  heroBannerImage: "/images/hero-showroom.jpg",
  offerEnabled: false,
  offerTitle: "",
  offerTitleHi: "",
  offerBody: "",
  offerBodyHi: "",
  offerLink: "/contact",
  phone: "",
  secondaryPhone: "",
  whatsapp: "",
  email: "",
  address: "",
  landmark: "",
  mapsUrl: "",
  openingHours: "",
  weeklyClosingDay: "",
  metaTitle: "",
  metaDescription: "",
  aboutTitle: "",
  aboutTitleHi: "",
  aboutBody: "",
  aboutBodyHi: "",
  showSampleDataNotice: true
};

export function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [emailNotifications, setEmailNotifications] = useState<"configured" | "not_configured">("not_configured");

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/settings").then((response) => response.json()),
      fetch("/api/admin/overview").then((response) => response.json())
    ]).then(([settingsPayload, overviewPayload]) => {
      setSettings(settingsPayload.settings ?? emptySettings);
      setEmailNotifications(overviewPayload.emailNotifications ?? "not_configured");
    }).finally(() => setLoading(false));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings)
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) return setMessage(result.error ?? "Unable to save settings.");
    setSettings(result.settings);
    setMessage("Settings saved successfully. Public pages will use the updated information.");
  };

  if (loading) return <div className="grid min-h-96 place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-teal border-t-transparent" /></div>;

  return (
    <div>
      <AdminPageHeader eyebrow="Website management" title="Business & website settings" description="Update public business information, homepage messaging, opening hours, Google Maps link and SEO content without changing source code." />
      <form onSubmit={submit} className="mt-8 space-y-7">
        <AdminCard className="p-6">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-teal"><Building2 className="h-5 w-5" /></span><div><h2 className="font-display text-xl font-bold text-navy">Business identity</h2><p className="mt-1 text-xs text-slate-400">Core information shown throughout the website.</p></div></div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label><span className="form-label">Business name</span><input value={settings.businessName} onChange={(event) => setSettings({ ...settings, businessName: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Tagline</span><input value={settings.tagline} onChange={(event) => setSettings({ ...settings, tagline: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Tagline — Hindi</span><input value={settings.taglineHi} onChange={(event) => setSettings({ ...settings, taglineHi: event.target.value })} className="form-field" /></label>
          </div>
          <label className="mt-5 block"><span className="form-label">Hero headline</span><input value={settings.heroHeadline} onChange={(event) => setSettings({ ...settings, heroHeadline: event.target.value })} className="form-field" /></label>
          <label className="mt-5 block"><span className="form-label">Hero headline — Hindi</span><input value={settings.heroHeadlineHi} onChange={(event) => setSettings({ ...settings, heroHeadlineHi: event.target.value })} className="form-field" /></label>
          <label className="mt-5 block"><span className="form-label">Hero subtitle</span><textarea value={settings.heroSubtitle} onChange={(event) => setSettings({ ...settings, heroSubtitle: event.target.value })} className="form-field min-h-24" /></label>
          <label className="mt-5 block"><span className="form-label">Hero subtitle — Hindi</span><textarea value={settings.heroSubtitleHi} onChange={(event) => setSettings({ ...settings, heroSubtitleHi: event.target.value })} className="form-field min-h-24" /></label>
          <ImageUploader label="Hero banner image" value={settings.heroBannerImage} onChange={(heroBannerImage) => setSettings({ ...settings, heroBannerImage })} />
          <div className="mt-5 rounded-2xl border border-slate-200 p-4">
            <label className="flex items-center gap-2 text-sm font-bold text-navy"><input type="checkbox" checked={settings.offerEnabled} onChange={(event) => setSettings({ ...settings, offerEnabled: event.target.checked })} /> Show promotional offer banner</label>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Offer title</span><input value={settings.offerTitle} onChange={(event) => setSettings({ ...settings, offerTitle: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Offer title — Hindi</span><input value={settings.offerTitleHi} onChange={(event) => setSettings({ ...settings, offerTitleHi: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Offer link</span><input value={settings.offerLink} onChange={(event) => setSettings({ ...settings, offerLink: event.target.value })} className="form-field" /></label>
            </div>
            <label className="mt-5 block"><span className="form-label">Offer message</span><textarea value={settings.offerBody} onChange={(event) => setSettings({ ...settings, offerBody: event.target.value })} className="form-field min-h-20" /></label>
            <label className="mt-5 block"><span className="form-label">Offer message — Hindi</span><textarea value={settings.offerBodyHi} onChange={(event) => setSettings({ ...settings, offerBodyHi: event.target.value })} className="form-field min-h-20" /></label>
          </div>
        </AdminCard>

        <AdminCard className="p-6">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-teal"><Phone className="h-5 w-5" /></span><div><h2 className="font-display text-xl font-bold text-navy">Contact & hours</h2><p className="mt-1 text-xs text-slate-400">Owner-confirmed contact information only.</p></div></div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label><span className="form-label">Primary phone</span><input value={settings.phone} onChange={(event) => setSettings({ ...settings, phone: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Secondary phone (optional)</span><input value={settings.secondaryPhone} onChange={(event) => setSettings({ ...settings, secondaryPhone: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">WhatsApp number</span><input value={settings.whatsapp} onChange={(event) => setSettings({ ...settings, whatsapp: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Email (optional)</span><input type="email" value={settings.email} onChange={(event) => setSettings({ ...settings, email: event.target.value })} className="form-field" placeholder="Leave blank if not provided" /></label>
            <label><span className="form-label">Weekly closing day</span><input value={settings.weeklyClosingDay} onChange={(event) => setSettings({ ...settings, weeklyClosingDay: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Opening hours</span><input value={settings.openingHours} onChange={(event) => setSettings({ ...settings, openingHours: event.target.value })} className="form-field" /></label>
          </div>
        </AdminCard>

        <AdminCard className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-navy">Owner email notifications</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">New orders, contact enquiries, reviews awaiting approval and order status changes can notify {settings.email || "the owner"}.</p>
              <p className="mt-2 text-xs text-slate-400">SMTP credentials stay on the server and are never shown in this dashboard.</p>
            </div>
            <span className={`status-pill ${emailNotifications === "configured" ? "success" : "warning"}`}>
              {emailNotifications === "configured" ? "SMTP configured" : "SMTP not configured"}
            </span>
          </div>
          {emailNotifications !== "configured" ? (
            <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              Add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM to the server environment to send email notifications.
            </p>
          ) : null}
        </AdminCard>

        <AdminCard className="p-6">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-teal"><MapPin className="h-5 w-5" /></span><div><h2 className="font-display text-xl font-bold text-navy">Store location</h2><p className="mt-1 text-xs text-slate-400">Used in local business structured data and contact pages.</p></div></div>
          <div className="mt-6 grid gap-5">
            <label><span className="form-label">Full address</span><textarea value={settings.address} onChange={(event) => setSettings({ ...settings, address: event.target.value })} className="form-field min-h-24" /></label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Landmark</span><input value={settings.landmark} onChange={(event) => setSettings({ ...settings, landmark: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Google Maps link</span><input type="url" value={settings.mapsUrl} onChange={(event) => setSettings({ ...settings, mapsUrl: event.target.value })} className="form-field" /></label>
            </div>
          </div>
        </AdminCard>

        <AdminCard className="p-6">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-teal"><Search className="h-5 w-5" /></span><div><h2 className="font-display text-xl font-bold text-navy">SEO & about content</h2><p className="mt-1 text-xs text-slate-400">Search-friendly page information for Google discovery.</p></div></div>
          <div className="mt-6 grid gap-5">
            <label><span className="form-label">Meta title</span><input value={settings.metaTitle} onChange={(event) => setSettings({ ...settings, metaTitle: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Meta description</span><textarea value={settings.metaDescription} onChange={(event) => setSettings({ ...settings, metaDescription: event.target.value })} className="form-field min-h-24" /></label>
            <label><span className="form-label">About heading — Hindi</span><input value={settings.aboutTitleHi} onChange={(event) => setSettings({ ...settings, aboutTitleHi: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">About body</span><textarea value={settings.aboutBody} onChange={(event) => setSettings({ ...settings, aboutBody: event.target.value })} className="form-field min-h-32" /></label>
            <label><span className="form-label">About body — Hindi</span><textarea value={settings.aboutBodyHi} onChange={(event) => setSettings({ ...settings, aboutBodyHi: event.target.value })} className="form-field min-h-32" /></label>
            <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy"><input type="checkbox" checked={settings.showSampleDataNotice} onChange={(event) => setSettings({ ...settings, showSampleDataNotice: event.target.checked })} /> Keep the sample-data notice visible until products are verified</label>
          </div>
        </AdminCard>

        <div className="sticky bottom-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur">
          <div className="flex items-center gap-3 text-sm text-slate-500">{message ? <><CheckCircle2 className="h-4 w-4 text-teal" /> {message}</> : <><MessageCircle className="h-4 w-4 text-teal" /> Changes apply to public pages immediately after saving.</>}</div>
          <SaveButton loading={saving} />
        </div>
      </form>
    </div>
  );
}
