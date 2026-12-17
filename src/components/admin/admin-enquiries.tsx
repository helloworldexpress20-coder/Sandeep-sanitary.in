"use client";

import { ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import type { Enquiry } from "@/lib/types";
import { formatDate, getWhatsAppUrl } from "@/lib/utils";
import { AdminButton, AdminCard, AdminPageHeader, EmptyAdminState } from "@/components/admin/admin-ui";

export function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [filter, setFilter] = useState<"all" | "new" | "contacted" | "closed">("all");

  const load = async () => {
    const response = await fetch("/api/admin/enquiries");
    const payload = await response.json();
    setEnquiries(payload.enquiries ?? []);
  };
  useEffect(() => { load(); }, []);

  const update = async (id: number, status: Enquiry["status"]) => {
    await fetch(`/api/admin/enquiries/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    await load();
  };

  const filtered = filter === "all" ? enquiries : enquiries.filter((enquiry) => enquiry.status === filter);

  return (
    <div>
      <AdminPageHeader eyebrow="Customer management" title="Enquiries" description="Review contact-form submissions, update enquiry status, call customers directly or continue the conversation through WhatsApp." />
      <div className="mt-7 flex flex-wrap gap-2">
        {(["all", "new", "contacted", "closed"] as const).map((value) => <AdminButton key={value} variant={filter === value ? "primary" : "secondary"} onClick={() => setFilter(value)}>{value[0].toUpperCase() + value.slice(1)}</AdminButton>)}
      </div>
      {filtered.length ? (
        <div className="mt-7 space-y-4">
          {filtered.map((enquiry) => (
            <AdminCard key={enquiry.id} className="p-5">
              <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-xl font-bold text-navy">{enquiry.name}</h2>
                    <span className={`status-pill ${enquiry.status === "new" ? "warning" : enquiry.status === "contacted" ? "success" : "neutral"}`}>{enquiry.status}</span>
                    <span className="text-xs text-slate-400">{formatDate(enquiry.createdAt)}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                    <a href={`tel:+91${enquiry.phone.replace(/\D/g, "")}`} className="flex items-center gap-2 hover:text-teal"><Phone className="h-3.5 w-3.5" /> {enquiry.phone}</a>
                    {enquiry.email ? <a href={`mailto:${enquiry.email}`} className="flex items-center gap-2 hover:text-teal"><Mail className="h-3.5 w-3.5" /> {enquiry.email}</a> : null}
                  </div>
                  {enquiry.productInterest ? <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-teal">Interested in: {enquiry.productInterest}</p> : null}
                  <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">{enquiry.message}</p>
                </div>
                <div className="flex flex-wrap gap-2 lg:w-52 lg:flex-col">
                  <a href={getWhatsAppUrl(enquiry.phone, `Hello ${enquiry.name}, thank you for your enquiry to Sandeep Sanitary.`)} target="_blank" rel="noopener noreferrer" className="button-primary min-h-10 w-full px-4 py-2 text-xs"><MessageCircle className="h-3.5 w-3.5" /> Reply on WhatsApp</a>
                  <select value={enquiry.status} onChange={(event) => update(enquiry.id, event.target.value as Enquiry["status"])} className="form-field min-h-10 py-2 text-xs">
                    <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                  </select>
                  {enquiry.email ? <a href={`mailto:${enquiry.email}`} className="button-secondary min-h-10 w-full px-4 py-2 text-xs"><ExternalLink className="h-3.5 w-3.5" /> Email</a> : null}
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      ) : <div className="mt-7"><EmptyAdminState title="No enquiries in this view." description="Customer contact-form submissions will appear here with their contact details and message." /></div>}
    </div>
  );
}
