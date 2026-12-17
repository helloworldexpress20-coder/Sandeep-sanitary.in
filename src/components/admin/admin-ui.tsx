"use client";

import { Loader2, Plus, Save, Trash2, UploadCloud, X } from "lucide-react";
import { ChangeEvent, useState } from "react";

export function AdminPageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-title mt-3 text-4xl text-navy">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function AdminCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function AdminButton({ children, onClick, type = "button", variant = "primary", disabled = false, className = "" }: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "secondary" | "danger" | "ghost";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-navy text-white hover:bg-teal",
    secondary: "border border-slate-200 bg-white text-navy hover:border-teal",
    danger: "bg-rose-50 text-rose-700 hover:bg-rose-100",
    ghost: "text-slate-500 hover:bg-slate-100"
  }[variant];
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-50 ${styles} ${className}`}>{children}</button>;
}

export function ImageUploader({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Upload failed.");
      onChange(payload.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <p className="form-label">{label}</p>
      <div className="flex gap-2">
        <input value={value} onChange={(event) => onChange(event.target.value)} className="form-field" placeholder="/uploads/... or https://..." />
        <label className="grid h-[3.25rem] w-[3.25rem] shrink-0 cursor-pointer place-items-center rounded-2xl bg-mist text-teal transition hover:bg-teal hover:text-white">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={upload} />
        </label>
      </div>
      {error ? <p className="mt-2 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}

export function EmptyAdminState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <Plus className="mx-auto h-10 w-10 text-teal" />
      <h3 className="mt-4 font-display text-2xl font-bold text-navy">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-slate-500">{description}</p>
    </div>
  );
}

export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-navy/65 p-4 backdrop-blur-sm">
      <div className="mx-auto my-6 max-w-3xl rounded-[2rem] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <h2 className="font-display text-2xl font-bold text-navy">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-100"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function SaveButton({ loading, label = "Save changes" }: { loading?: boolean; label?: string }) {
  return <AdminButton type="submit" disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {loading ? "Saving..." : label}</AdminButton>;
}

export function DeleteButton({ onClick, loading = false }: { onClick: () => void; loading?: boolean }) {
  return <AdminButton variant="danger" onClick={onClick} disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete</AdminButton>;
}
