import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getSettings, updateSettings } from "@/lib/db";

const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(220),
  taglineHi: z.string().trim().max(220).default(""),
  heroHeadline: z.string().trim().max(180),
  heroHeadlineHi: z.string().trim().max(180).default(""),
  heroSubtitle: z.string().trim().max(500),
  heroSubtitleHi: z.string().trim().max(500).default(""),
  heroBannerImage: z.string().trim().max(500).default("/images/hero-showroom.jpg"),
  offerEnabled: z.boolean().default(false),
  offerTitle: z.string().trim().max(180).default(""),
  offerTitleHi: z.string().trim().max(180).default(""),
  offerBody: z.string().trim().max(500).default(""),
  offerBodyHi: z.string().trim().max(500).default(""),
  offerLink: z.string().trim().max(300).default("/contact"),
  phone: z.string().trim().min(10).max(15),
  secondaryPhone: z.string().trim().max(15).default(""),
  whatsapp: z.string().trim().min(10).max(15),
  email: z.string().trim().email().max(150).or(z.literal("")),
  address: z.string().trim().max(300),
  landmark: z.string().trim().max(180),
  mapsUrl: z.string().trim().url().max(500),
  openingHours: z.string().trim().max(120),
  weeklyClosingDay: z.string().trim().max(80),
  metaTitle: z.string().trim().max(180),
  metaDescription: z.string().trim().max(320),
  aboutTitle: z.string().trim().max(180),
  aboutTitleHi: z.string().trim().max(180).default(""),
  aboutBody: z.string().trim().max(1200),
  aboutBodyHi: z.string().trim().max(1200).default(""),
  showSampleDataNotice: z.boolean()
});

export async function GET() {
  if (!(await verifyAdmin())) return unauthorized();
  return NextResponse.json({ settings: await getSettings() });
}

export async function PUT(request: NextRequest) {
  if (!(await verifyAdmin())) return unauthorized();
  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid settings.");
  return NextResponse.json({ settings: await updateSettings(parsed.data) });
}
