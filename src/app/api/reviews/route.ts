import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sqlRun } from "@/lib/db";
import { sendOwnerNotification } from "@/lib/email";

const reviewSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  content: z.string().trim().min(12).max(1000),
  imageUrl: z.string().trim().url().max(500).or(z.literal("")),
  productSlug: z.string().trim().max(160).default(""),
  website: z.string().max(0).optional()
});

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = reviewSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the review." }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true });
  const result = await sqlRun(
    "INSERT INTO reviews (customer_name, rating, content, image_url, product_slug, status) VALUES (?, ?, ?, ?, ?, 'pending')",
    [parsed.data.customerName, parsed.data.rating, parsed.data.content, parsed.data.imageUrl, parsed.data.productSlug]
  );
  await sendOwnerNotification(
    "New customer review needs approval — Sandeep Sanitary",
    [
      "A customer review is waiting for moderation.",
      "",
      `Customer: ${parsed.data.customerName}`,
      `Rating: ${parsed.data.rating} / 5`,
      `Product: ${parsed.data.productSlug || "Store review"}`,
      `Review: ${parsed.data.content}`,
      "",
      "Sign in to the owner dashboard to approve or reject the review."
    ].join("\n")
  );
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
}
