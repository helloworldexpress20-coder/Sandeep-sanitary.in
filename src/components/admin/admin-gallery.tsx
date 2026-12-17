"use client";

import Image from "next/image";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { GalleryItem } from "@/lib/types";
import { AdminButton, AdminCard, AdminPageHeader, EmptyAdminState, ImageUploader, Modal, SaveButton } from "@/components/admin/admin-ui";

const categories = ["Shop Exterior", "Shop Interior", "Product Shelves", "Sanitaryware", "Paints", "Plumbing", "Lighting", "Shop Owner"];

type GalleryForm = { id: number | null; category: string; title: string; caption: string; imageUrl: string; sortOrder: string; isSample: boolean };
const emptyGallery: GalleryForm = { id: null, category: "Shop Exterior", title: "", caption: "", imageUrl: "", sortOrder: "0", isSample: false };

export function AdminGallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [form, setForm] = useState<GalleryForm>(emptyGallery);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/gallery");
    const payload = await response.json();
    setItems(payload.items ?? []);
  };
  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    if (form.id) {
      const response = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: form.category, title: form.title, caption: form.caption, imageUrl: form.imageUrl, sortOrder: Number(form.sortOrder), isSample: form.isSample })
      });
      const result = await response.json();
      setSaving(false);
      if (!response.ok) return setMessage(result.error ?? "Unable to save image.");
      await fetch(`/api/admin/gallery/${form.id}`, { method: "DELETE" });
    } else {
      const response = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: form.category, title: form.title, caption: form.caption, imageUrl: form.imageUrl, sortOrder: Number(form.sortOrder), isSample: form.isSample })
      });
      const result = await response.json();
      setSaving(false);
      if (!response.ok) return setMessage(result.error ?? "Unable to save image.");
    }
    setOpen(false);
    setMessage("");
    await load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this gallery photograph?")) return;
    await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div>
      <AdminPageHeader eyebrow="Gallery management" title="Shop photography" description="Upload genuine exterior, interior, shelf, product and owner photographs. Use captions and categories to organise the public masonry gallery." action={<AdminButton onClick={() => { setForm(emptyGallery); setOpen(true); }}><Plus className="h-4 w-4" /> Upload photograph</AdminButton>} />
      {message ? <p className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{message}</p> : null}
      {items.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <AdminCard key={item.id} className="overflow-hidden">
              <div className="relative aspect-[4/3]"><Image src={item.imageUrl} alt={item.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /></div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-3"><p className="text-xs font-bold uppercase tracking-[0.12em] text-teal">{item.category}</p><span className={`status-pill ${item.isSample ? "warning" : "neutral"}`}>{item.isSample ? "Sample" : "Owner photo"}</span></div>
                <h2 className="mt-2 font-bold text-navy">{item.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-slate-500">{item.caption}</p>
                <div className="mt-4 flex gap-2">
                  <AdminButton variant="secondary" onClick={() => { setForm({ id: item.id, category: item.category, title: item.title, caption: item.caption, imageUrl: item.imageUrl, sortOrder: String(item.sortOrder), isSample: item.isSample }); setOpen(true); }}><Edit3 className="h-3.5 w-3.5" /> Edit</AdminButton>
                  <AdminButton variant="danger" onClick={() => remove(item.id)}><Trash2 className="h-3.5 w-3.5" /> Delete</AdminButton>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      ) : <div className="mt-8"><EmptyAdminState title="The photography library is ready." description="Upload the owner’s real shop photographs here. The public gallery currently shows an honest pending state instead of fabricated storefront imagery." /></div>}
      {open ? (
        <Modal title={form.id ? "Edit gallery photograph" : "Upload gallery photograph"} onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-5">
            <ImageUploader label="Photograph" value={form.imageUrl} onChange={(imageUrl) => setForm({ ...form, imageUrl })} />
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Category</span><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="form-field">{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label><span className="form-label">Sort order</span><input type="number" min="0" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} className="form-field" /></label>
            </div>
            <label><span className="form-label">Title</span><input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Caption</span><textarea value={form.caption} onChange={(event) => setForm({ ...form, caption: event.target.value })} className="form-field min-h-24" /></label>
            <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy"><input type="checkbox" checked={form.isSample} onChange={(event) => setForm({ ...form, isSample: event.target.checked })} /> Mark as sample/placeholder image</label>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><AdminButton variant="secondary" onClick={() => setOpen(false)}>Cancel</AdminButton><SaveButton loading={saving} /></div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
