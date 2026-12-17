import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getReviews, sqlGet, sqlRun } from "@/lib/db";

const reviewPatchSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
  verifiedPurchase: z.boolean().optional()
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const reviewId = Number(id);
  const exists = await sqlGet("SELECT id FROM reviews WHERE id = ?", [reviewId]);
  if (!exists) return invalid("Review not found.");
  const parsed = reviewPatchSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Invalid review status.");
  if (parsed.data.verifiedPurchase === undefined) {
    await sqlRun("UPDATE reviews SET status = ? WHERE id = ?", [parsed.data.status, reviewId]);
  } else {
    await sqlRun("UPDATE reviews SET status = ?, verified_purchase = ? WHERE id = ?", [parsed.data.status, parsed.data.verifiedPurchase ? 1 : 0, reviewId]);
  }
  return NextResponse.json({ ok: true, review: (await getReviews("all")).find((review) => review.id === reviewId) });
}
