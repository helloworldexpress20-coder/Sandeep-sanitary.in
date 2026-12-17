"use client";

import { BadgeCheck, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Brand } from "@/lib/types";
import { AdminButton, AdminCard, AdminPageHeader, EmptyAdminState, SaveButton } from "@/components/admin/admin-ui";

export function AdminBrands() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [verified, setVerified] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/brands");
    const payload = await response.json();
    setBrands(payload.brands ?? []);
  };
  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    const response = await fetch("/api/admin/brands", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, description, isVerified: verified }) });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) return setMessage(result.error ?? "Unable to add brand.");
    setName("");
    setDescription("");
    setVerified(false);
    setMessage("");
    await load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this brand?")) return;
    await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div>
      <AdminPageHeader eyebrow="Brand management" title="Verified brands" description="Add only brands genuinely stocked or confirmed by the store. The website does not display unverified featured-brand claims." />
      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <AdminCard className="p-6">
          <h2 className="font-display text-2xl font-bold text-navy">Add a brand</h2>
          <form onSubmit={submit} className="mt-5 space-y-5">
            <label><span className="form-label">Brand name</span><input required value={name} onChange={(event) => setName(event.target.value)} className="form-field" /></label>
            <label><span className="form-label">Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} className="form-field min-h-24" /></label>
            <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy"><input type="checkbox" checked={verified} onChange={(event) => setVerified(event.target.checked)} /> Verified by Sandeep Sanitary</label>
            {message ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{message}</p> : null}
            <SaveButton loading={saving} label="Add brand" />
          </form>
        </AdminCard>
        <AdminCard className="overflow-hidden">
          <div className="border-b border-slate-100 p-5"><h2 className="font-display text-2xl font-bold text-navy">Brand directory</h2></div>
          {brands.length ? <div className="divide-y divide-slate-100">
            {brands.map((brand) => (
              <div key={brand.id} className="flex items-center gap-4 p-5">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-teal"><BadgeCheck className="h-5 w-5" /></span>
                <div className="flex-1"><p className="font-bold text-navy">{brand.name}</p><p className="mt-1 text-xs text-slate-500">{brand.description || "No description"}</p></div>
                <span className={`status-pill ${brand.isVerified ? "success" : "warning"}`}>{brand.isVerified ? "Verified" : "Unverified"}</span>
                <AdminButton variant="danger" onClick={() => remove(brand.id)}><Trash2 className="h-3.5 w-3.5" /></AdminButton>
              </div>
            ))}
          </div> : <EmptyAdminState title="No brands added yet." description="Add a brand only after confirming that Sandeep Sanitary carries it or has verified product information." />}
        </AdminCard>
      </div>
    </div>
  );
}
