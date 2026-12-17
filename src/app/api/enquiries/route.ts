import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSettings, sqlRun } from "@/lib/db";
import { getOwnerEmail } from "@/lib/auth";
import { sendOwnerNotification } from "@/lib/email";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid phone number."),
  email: z.string().trim().email().max(120).or(z.literal("")),
  productInterest: z.string().trim().max(160).default(""),
  message: z.string().trim().min(8).max(1200),
  website: z.string().max(0).optional()
});

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = enquirySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true });
  const result = await sqlRun(
    "INSERT INTO enquiries (name, phone, email, product_interest, message) VALUES (?, ?, ?, ?, ?)",
    [parsed.data.name, parsed.data.phone, parsed.data.email, parsed.data.productInterest, parsed.data.message]
  );
  const settings = await getSettings();
  await sendOwnerNotification(
    "New website enquiry — Sandeep Sanitary",
    [
      "A new customer enquiry was submitted on the Sandeep Sanitary website.",
      "",
      `Customer: ${parsed.data.name}`,
      `Phone: ${parsed.data.phone}`,
      `Email: ${parsed.data.email || "Not provided"}`,
      `Product interest: ${parsed.data.productInterest || "Not specified"}`,
      `Message: ${parsed.data.message}`,
      "",
      `Owner inbox: ${getOwnerEmail()}`,
      `Business phone: ${settings.phone}`
    ].join("\n")
  );
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
}
