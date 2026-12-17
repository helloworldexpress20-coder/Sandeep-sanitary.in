"use client";

import { CheckCircle2, Send } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

export function ContactForm({ productInterest = "" }: { productInterest?: string }) {
  const [interest, setInterest] = useState(productInterest);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("product");
    if (value) setInterest(value);
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      productInterest: interest,
      message: String(form.get("message") ?? ""),
      website: String(form.get("website") ?? "")
    };
    try {
      const response = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to submit enquiry.");
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to submit enquiry.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-teal-200 bg-mist p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-teal" />
        <h2 className="mt-5 font-display text-3xl font-bold text-navy">Your enquiry has been received.</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">The store can review your details in the secure admin dashboard. For an immediate conversation, use the WhatsApp button.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="surface-card p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label><span className="form-label">Customer name</span><input name="name" required maxLength={80} className="form-field" placeholder="Your full name" /></label>
        <label><span className="form-label">Phone number</span><input name="phone" required minLength={10} maxLength={15} inputMode="tel" className="form-field" placeholder="10-digit mobile number" /></label>
      </div>
      <label className="mt-5 block"><span className="form-label">Email address (optional)</span><input name="email" type="email" maxLength={120} className="form-field" placeholder="you@example.com" /></label>
      <label className="mt-5 block"><span className="form-label">Product interested in</span><input value={interest} onChange={(event) => setInterest(event.target.value)} name="productInterest" maxLength={160} className="form-field" placeholder="Product name, category or requirement" /></label>
      <label className="mt-5 block"><span className="form-label">Message</span><textarea name="message" required minLength={8} maxLength={1200} className="form-field min-h-36 resize-y" placeholder="Tell us what you are looking for." /></label>
      <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      {error ? <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
      <button disabled={loading} className="button-primary mt-6 w-full">{loading ? "Sending..." : <><Send className="h-4 w-4" /> Send enquiry</>}</button>
      <p className="mt-3 text-center text-xs text-slate-400">Submitting this form does not send a WhatsApp message. Use WhatsApp for a direct chat.</p>
    </form>
  );
}
