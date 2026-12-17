"use client";

import { BadgeCheck, Check, ShieldCheck, Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Review } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { AdminButton, AdminCard, AdminPageHeader, EmptyAdminState } from "@/components/admin/admin-ui";

export function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [busyId, setBusyId] = useState(0);

  const load = async () => {
    const response = await fetch("/api/admin/reviews");
    const payload = await response.json();
    setReviews(payload.reviews ?? []);
  };
  useEffect(() => { load(); }, []);

  const update = async (id: number, status: Review["status"], verifiedPurchase?: boolean) => {
    setBusyId(id);
    await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(verifiedPurchase === undefined ? { status } : { status, verifiedPurchase })
    });
    setBusyId(0);
    await load();
  };

  const filtered = filter === "all" ? reviews : reviews.filter((review) => review.status === filter);

  return (
    <div>
      <AdminPageHeader eyebrow="Trust & moderation" title="Customer reviews" description="Approve genuine customer feedback before it appears publicly. Use the verified-purchase label only where the transaction can be substantiated." />
      <div className="mt-7 flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((value) => (
          <AdminButton key={value} variant={filter === value ? "primary" : "secondary"} onClick={() => setFilter(value)}>{value[0].toUpperCase() + value.slice(1)}</AdminButton>
        ))}
      </div>
      {filtered.length ? (
        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          {filtered.map((review) => (
            <AdminCard key={review.id} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1 text-amber-400">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className={`h-4 w-4 ${index < review.rating ? "fill-current" : "opacity-25"}`} />)}</div>
                  <h2 className="mt-3 font-display text-xl font-bold text-navy">{review.customerName}</h2>
                  <p className="mt-1 text-xs text-slate-400">{formatDate(review.createdAt)}</p>
                  {review.productSlug ? <p className="mt-2 text-xs font-bold text-teal">Product: {review.productSlug}</p> : null}
                </div>
                <span className={`status-pill ${review.status === "approved" ? "success" : review.status === "pending" ? "warning" : "danger"}`}>{review.status}</span>
              </div>
              <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">“{review.content}”</p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {review.status !== "approved" ? <AdminButton disabled={busyId === review.id} onClick={() => update(review.id, "approved")}><Check className="h-4 w-4" /> Approve</AdminButton> : null}
                {review.status !== "rejected" ? <AdminButton variant="danger" disabled={busyId === review.id} onClick={() => update(review.id, "rejected")}><X className="h-4 w-4" /> Reject</AdminButton> : null}
                <AdminButton variant={review.verifiedPurchase ? "primary" : "secondary"} disabled={busyId === review.id} onClick={() => update(review.id, review.status, !review.verifiedPurchase)}>
                  <BadgeCheck className="h-4 w-4" /> {review.verifiedPurchase ? "Verified purchase" : "Mark verified"}
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
      ) : <div className="mt-7"><EmptyAdminState title="No reviews in this view." description="Customer review submissions will appear here for moderation. The website never seeds fake reviews or ratings." /></div>}
      <AdminCard className="mt-8 flex gap-4 p-5">
        <ShieldCheck className="h-6 w-6 shrink-0 text-teal" />
        <p className="text-sm leading-7 text-slate-600"><strong className="text-navy">Moderation standard:</strong> approve only feedback from a real customer. Remove names, contact details or claims that cannot be supported when necessary.</p>
      </AdminCard>
    </div>
  );
}
