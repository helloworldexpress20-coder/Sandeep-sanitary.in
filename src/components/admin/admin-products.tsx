"use client";

import Image from "next/image";
import { Edit3, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { Category, Product, ProductImage, StockStatus } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { AdminButton, AdminCard, AdminPageHeader, DeleteButton, ImageUploader, Modal, SaveButton } from "@/components/admin/admin-ui";

type ProductFormState = {
  id: number | null;
  name: string;
  nameHi: string;
  brand: string;
  model: string;
  categoryId: number;
  description: string;
  descriptionHi: string;
  sizes: string;
  colors: string;
  price: string;
  discountedPrice: string;
  stockStatus: StockStatus;
  featured: boolean;
  isSample: boolean;
  images: { url: string; alt: string }[];
};

const emptyForm = (categoryId: number): ProductFormState => ({
  id: null,
  name: "",
  nameHi: "",
  brand: "",
  model: "",
  categoryId,
  description: "",
  descriptionHi: "",
  sizes: "",
  colors: "",
  price: "",
  discountedPrice: "",
  stockStatus: "enquire",
  featured: false,
  isSample: true,
  images: [{ url: "", alt: "" }]
});

export function AdminProducts({ categories }: { categories: Category[] }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => emptyForm(categories[0]?.id ?? 1));
  const [specRows, setSpecRows] = useState<{ key: string; value: string }[]>([]);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    const response = await fetch("/api/admin/products");
    const payload = await response.json();
    setProducts(payload.products ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm(emptyForm(categories[0]?.id ?? 1));
    setSpecRows([{ key: "Material", value: "" }, { key: "Finish", value: "" }]);
    setMessage("");
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setForm({
      id: product.id,
      name: product.name,
      nameHi: product.nameHi,
      brand: product.brand,
      model: product.model,
      categoryId: product.categoryId,
      description: product.description,
      descriptionHi: product.descriptionHi,
      sizes: product.sizes.join(", "),
      colors: product.colors.join(", "),
      price: product.price === null ? "" : String(product.price),
      discountedPrice: product.discountedPrice === null ? "" : String(product.discountedPrice),
      stockStatus: product.stockStatus,
      featured: product.featured,
      isSample: product.isSample,
      images: product.images.length ? product.images.map((image) => ({ url: image.url, alt: image.alt })) : [{ url: "", alt: "" }]
    });
    setSpecRows(Object.entries(product.specifications).map(([key, value]) => ({ key, value })));
    setMessage("");
    setFormOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const payload = {
      name: form.name,
      nameHi: form.nameHi,
      brand: form.brand,
      model: form.model,
      categoryId: Number(form.categoryId),
      description: form.description,
      descriptionHi: form.descriptionHi,
      specifications: Object.fromEntries(specRows.filter((row) => row.key.trim()).map((row) => [row.key.trim(), row.value.trim()])),
      sizes: form.sizes.split(",").map((item) => item.trim()).filter(Boolean),
      colors: form.colors.split(",").map((item) => item.trim()).filter(Boolean),
      price: form.price === "" ? null : Number(form.price),
      discountedPrice: form.discountedPrice === "" ? null : Number(form.discountedPrice),
      stockStatus: form.stockStatus,
      featured: form.featured,
      isSample: form.isSample,
      images: form.images.filter((image) => image.url.trim()).map((image) => ({ url: image.url.trim(), alt: image.alt.trim() }))
    };
    const response = await fetch(form.id ? `/api/admin/products/${form.id}` : "/api/admin/products", {
      method: form.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) {
      setMessage(result.error ?? "Unable to save product.");
      return;
    }
    setFormOpen(false);
    await load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) {
      setMessage(result.error ?? "Unable to delete product.");
      return;
    }
    await load();
  };

  const categoryMap = useMemo(() => new Map(categories.map((category) => [category.id, category.name])), [categories]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Product management"
        title="Products & inventory"
        description="Add verified catalogue records, manage prices and stock status, and upload multiple product photographs. Keep records marked as sample until the information is confirmed."
        action={<AdminButton onClick={openCreate}><Plus className="h-4 w-4" /> Add product</AdminButton>}
      />
      {message ? <p className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{message}</p> : null}
      <AdminCard className="mt-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead className="bg-slate-50 text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">
              <tr><th className="p-4">Product</th><th className="p-4">Category</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4">Data status</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="p-12 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-teal" /></td></tr>
              ) : products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Image src={product.images[0]?.url ?? "/images/placeholders/hardware.svg"} alt="" width={52} height={52} className="h-13 w-13 rounded-xl object-cover" />
                      <div><p className="font-bold text-navy">{product.name}</p><p className="mt-1 text-xs text-slate-400">{product.model || "No model"} · {product.brand || "No brand"}</p></div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-slate-600">{categoryMap.get(product.categoryId) ?? "Unknown"}</td>
                  <td className="p-4 text-sm font-bold text-navy">{formatCurrency(product.discountedPrice ?? product.price)}</td>
                  <td className="p-4"><span className={`status-pill ${product.stockStatus === "available" ? "success" : product.stockStatus === "enquire" ? "warning" : "neutral"}`}>{product.stockStatus.replaceAll("_", " ")}</span></td>
                  <td className="p-4"><span className={`status-pill ${product.isSample ? "warning" : "success"}`}>{product.isSample ? "Sample" : "Verified"}</span></td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <AdminButton variant="secondary" onClick={() => openEdit(product)}><Edit3 className="h-3.5 w-3.5" /> Edit</AdminButton>
                      <AdminButton variant="danger" onClick={() => remove(product.id)}><Trash2 className="h-3.5 w-3.5" /></AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {formOpen ? (
        <Modal title={form.id ? "Edit product" : "Add new product"} onClose={() => setFormOpen(false)}>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Product name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Product name — Hindi</span><input value={form.nameHi} onChange={(event) => setForm({ ...form, nameHi: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Category</span><select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: Number(event.target.value) })} className="form-field">{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
              <label><span className="form-label">Brand</span><input value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} className="form-field" placeholder="Leave blank if unverified" /></label>
              <label><span className="form-label">Model / SKU</span><input value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })} className="form-field" /></label>
            </div>
            <label><span className="form-label">Description</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="form-field min-h-28" /></label>
            <label><span className="form-label">Description — Hindi</span><textarea value={form.descriptionHi} onChange={(event) => setForm({ ...form, descriptionHi: event.target.value })} className="form-field min-h-28" /></label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Price (₹)</span><input type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="form-field" placeholder="Blank = price on enquiry" /></label>
              <label><span className="form-label">Discounted price (₹)</span><input type="number" min="0" value={form.discountedPrice} onChange={(event) => setForm({ ...form, discountedPrice: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Sizes (comma-separated)</span><input value={form.sizes} onChange={(event) => setForm({ ...form, sizes: event.target.value })} className="form-field" placeholder="Small, Medium, Large" /></label>
              <label><span className="form-label">Colours (comma-separated)</span><input value={form.colors} onChange={(event) => setForm({ ...form, colors: event.target.value })} className="form-field" placeholder="White, Chrome" /></label>
              <label><span className="form-label">Stock status</span><select value={form.stockStatus} onChange={(event) => setForm({ ...form, stockStatus: event.target.value as StockStatus })} className="form-field"><option value="enquire">Enquire for availability</option><option value="available">Available</option><option value="out_of_stock">Out of stock</option><option value="discontinued">Discontinued</option></select></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Featured</label>
                <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy"><input type="checkbox" checked={form.isSample} onChange={(event) => setForm({ ...form, isSample: event.target.checked })} /> Sample data</label>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><p className="form-label">Specifications</p><AdminButton variant="secondary" onClick={() => setSpecRows([...specRows, { key: "", value: "" }])}><Plus className="h-3.5 w-3.5" /> Add row</AdminButton></div>
              <div className="mt-3 space-y-3">
                {specRows.map((row, index) => (
                  <div key={index} className="grid gap-2 sm:grid-cols-[0.8fr_1.2fr_auto]">
                    <input value={row.key} onChange={(event) => setSpecRows(specRows.map((item, itemIndex) => itemIndex === index ? { ...item, key: event.target.value } : item))} className="form-field" placeholder="Specification" />
                    <input value={row.value} onChange={(event) => setSpecRows(specRows.map((item, itemIndex) => itemIndex === index ? { ...item, value: event.target.value } : item))} className="form-field" placeholder="Verified value" />
                    <AdminButton variant="ghost" onClick={() => setSpecRows(specRows.filter((_, itemIndex) => itemIndex !== index))}><X className="h-4 w-4" /></AdminButton>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><p className="form-label">Product photographs</p><AdminButton variant="secondary" onClick={() => setForm({ ...form, images: [...form.images, { url: "", alt: "" }] })}><ImagePlus className="h-3.5 w-3.5" /> Add image</AdminButton></div>
              <div className="mt-3 space-y-3">
                {form.images.map((image, index) => (
                  <div key={index} className="grid gap-2 sm:grid-cols-[1fr_0.7fr_auto] sm:items-end">
                    <ImageUploader label={`Image ${index + 1}`} value={image.url} onChange={(url) => setForm({ ...form, images: form.images.map((item, itemIndex) => itemIndex === index ? { ...item, url } : item) })} />
                    <label><span className="form-label">Alt text</span><input value={image.alt} onChange={(event) => setForm({ ...form, images: form.images.map((item, itemIndex) => itemIndex === index ? { ...item, alt: event.target.value } : item) })} className="form-field" placeholder="Describe the image" /></label>
                    <AdminButton variant="ghost" onClick={() => setForm({ ...form, images: form.images.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 className="h-4 w-4" /></AdminButton>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <AdminButton variant="secondary" onClick={() => setFormOpen(false)}>Cancel</AdminButton>
              <SaveButton loading={saving} />
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
