"use client";

import { BadgeCheck, CalendarDays, Camera, CheckCircle2, Send, Star } from "lucide-react";
import { FormEvent, useState } from "react";
import type { Review } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  const [filter, setFilter] = useState<"all" | "5" | "4" | "recent">("all");
  const filtered = reviews
    .filter((review) => filter === "all" || filter === "recent" || review.rating === Number(filter))
    .slice(0, filter === "recent" ? 4 : 20);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["all", "5", "4", "recent"] as const).map((value) => (
          <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-full px-4 py-2 text-xs font-bold transition ${filter === value ? "bg-navy text-white" : "bg-white text-slate-600 hover:text-teal"}`}>
            {value === "all" ? "All Reviews" : value === "recent" ? "Recent Reviews" : `${value} Star`}
          </button>
        ))}
      </div>
      {filtered.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {filtered.map((review) => (
            <article key={review.id} className="surface-card p-7">
              <div className="flex items-center gap-1 text-amber-400">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className={`h-4 w-4 ${index < review.rating ? "fill-current" : "opacity-25"}`} />)}</div>
              <p className="mt-5 text-base leading-8 text-slate-600">“{review.content}”</p>
              <div className="mt-6 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-navy">{review.customerName}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400"><CalendarDays className="h-3 w-3" /> {formatDate(review.createdAt)}</p>
                </div>
                {review.verifiedPurchase ? <span className="status-pill success"><BadgeCheck className="mr-1 h-3 w-3" /> Verified purchase</span> : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Star className="mx-auto h-12 w-12 text-amber-300" />
          <h3 className="mt-5 font-display text-3xl font-bold text-navy">No approved reviews yet.</h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">Only genuine customer feedback appears here after approval. Use the form to share your real experience.</p>
        </div>
      )}
    </div>
  );
}

export function ReviewForm({ productSlug = "" }: { productSlug?: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      rating,
      content: String(form.get("content") ?? ""),
      imageUrl: String(form.get("imageUrl") ?? ""),
      productSlug: String(form.get("productSlug") ?? ""),
      website: String(form.get("website") ?? "")
    };
    try {
      const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to submit review.");
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to submit review.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-teal-200 bg-mist p-8 text-center">
        <CheckCircle2 className="mx-auto h-11 w-11 text-teal" />
        <h3 className="mt-4 font-display text-2xl font-bold text-navy">Thank you for sharing your experience.</h3>
        <p className="mt-2 text-sm text-slate-600">Your review has been received and will appear publicly only after store approval.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="surface-card p-6 sm:p-8">
      <p className="eyebrow">Share your experience</p>
      <h2 className="mt-3 font-display text-3xl font-bold text-navy">Write a genuine customer review.</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label><span className="form-label">Customer name</span><input name="customerName" required maxLength={80} className="form-field" placeholder="Your full name" /></label>
        <label>
          <span className="form-label">Rating</span>
          <div className="flex h-[3.25rem] items-center gap-2 rounded-2xl border border-slate-200 px-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <button key={index} type="button" onClick={() => setRating(index + 1)} aria-label={`${index + 1} stars`}>
                <Star className={`h-6 w-6 ${index < rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
              </button>
            ))}
          </div>
        </label>
      </div>
      <label className="mt-5 block"><span className="form-label">Your review</span><textarea name="content" required minLength={12} maxLength={1000} className="form-field min-h-36 resize-y" placeholder="Describe your genuine experience with Sandeep Sanitary." /></label>
      <label className="mt-5 block"><span className="form-label">Photo URL (optional)</span><input name="imageUrl" type="url" className="form-field" placeholder="https://..." /></label>
      <input type="hidden" name="productSlug" value={productSlug} />
      <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500"><Camera className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Upload only photographs you have permission to share. Reviews are moderated before publishing.</p>
      {error ? <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
      <button disabled={loading} className="button-primary mt-6 w-full">{loading ? "Submitting..." : <><Send className="h-4 w-4" /> Submit for approval</>}</button>
    </form>
  );
}
