"use client";

import { Edit3, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Category } from "@/lib/types";
import { AdminButton, AdminCard, AdminPageHeader, DeleteButton, ImageUploader, Modal, SaveButton } from "@/components/admin/admin-ui";

type CategoryForm = {
  id: number | null;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  image: string;
  parentId: string;
  sortOrder: string;
  isSample: boolean;
};

const emptyCategory: CategoryForm = { id: null, name: "", nameHi: "", description: "", descriptionHi: "", image: "", parentId: "", sortOrder: "0", isSample: true };

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<CategoryForm>(emptyCategory);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/categories");
    const payload = await response.json();
    setCategories(payload.categories ?? []);
  };

  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      nameHi: form.nameHi,
      description: form.description,
      descriptionHi: form.descriptionHi,
      image: form.image,
      parentId: form.parentId ? Number(form.parentId) : null,
      sortOrder: Number(form.sortOrder) || 0,
      isSample: form.isSample
    };
    const response = await fetch(form.id ? `/api/admin/categories/${form.id}` : "/api/admin/categories", {
      method: form.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) {
      setMessage(result.error ?? "Unable to save category.");
      return;
    }
    setOpen(false);
    setMessage("");
    await load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this category?")) return;
    const response = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) setMessage(result.error ?? "Unable to delete category.");
    await load();
  };

  return (
    <div>
      <AdminPageHeader eyebrow="Catalogue structure" title="Categories" description="Create unlimited top-level categories and subcategories. Delete controls protect categories that still contain products or children." action={<AdminButton onClick={() => { setForm(emptyCategory); setOpen(true); }}><Plus className="h-4 w-4" /> Add category</AdminButton>} />
      {message ? <p className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{message}</p> : null}
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <AdminCard key={category.id} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-teal">{category.parentId ? "Subcategory" : "Main category"}</p><h2 className="mt-2 font-display text-xl font-bold text-navy">{category.name}</h2>{category.nameHi ? <p className="mt-1 text-sm font-semibold text-teal">{category.nameHi}</p> : null}<p className="mt-2 text-xs text-slate-400">{category.productCount ?? 0} products · /{category.slug}</p></div>
              <span className={`status-pill ${category.isSample ? "warning" : "success"}`}>{category.isSample ? "Sample" : "Verified"}</span>
            </div>
            <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">{category.description || "No description added."}</p>
            <div className="mt-5 flex gap-2">
              <AdminButton variant="secondary" onClick={() => { setForm({ id: category.id, name: category.name, nameHi: category.nameHi, description: category.description, descriptionHi: category.descriptionHi, image: category.image, parentId: category.parentId ? String(category.parentId) : "", sortOrder: String(category.sortOrder), isSample: category.isSample }); setOpen(true); }}><Edit3 className="h-3.5 w-3.5" /> Edit</AdminButton>
              <DeleteButton onClick={() => remove(category.id)} />
            </div>
          </AdminCard>
        ))}
      </div>
      {open ? (
        <Modal title={form.id ? "Edit category" : "Add category"} onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Category name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Category name — Hindi</span><input value={form.nameHi} onChange={(event) => setForm({ ...form, nameHi: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Parent category</span><select value={form.parentId} onChange={(event) => setForm({ ...form, parentId: event.target.value })} className="form-field"><option value="">Top-level category</option>{categories.filter((category) => category.id !== form.id && !category.parentId).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            </div>
            <label><span className="form-label">Description</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="form-field min-h-28" /></label>
            <label><span className="form-label">Description — Hindi</span><textarea value={form.descriptionHi} onChange={(event) => setForm({ ...form, descriptionHi: event.target.value })} className="form-field min-h-28" /></label>
            <ImageUploader label="Category image" value={form.image} onChange={(image) => setForm({ ...form, image })} />
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Sort order</span><input type="number" min="0" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} className="form-field" /></label>
              <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy"><input type="checkbox" checked={form.isSample} onChange={(event) => setForm({ ...form, isSample: event.target.checked })} /> Mark content as sample</label>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><AdminButton variant="secondary" onClick={() => setOpen(false)}>Cancel</AdminButton><SaveButton loading={saving} /></div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
