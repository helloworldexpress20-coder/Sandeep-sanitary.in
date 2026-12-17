"use client";

import Image from "next/image";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Project } from "@/lib/types";
import { AdminButton, AdminCard, AdminPageHeader, EmptyAdminState, ImageUploader, Modal, SaveButton } from "@/components/admin/admin-ui";

type ProjectForm = {
  id: number | null;
  title: string;
  category: string;
  location: string;
  description: string;
  imageUrl: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  productsUsed: string;
  status: "draft" | "published";
  isSample: boolean;
};

const emptyProject: ProjectForm = { id: null, title: "", category: "Bathroom Project", location: "", description: "", imageUrl: "", beforeImageUrl: "", afterImageUrl: "", productsUsed: "", status: "draft", isSample: true };

export function AdminProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectForm>(emptyProject);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/projects");
    const payload = await response.json();
    setProjects(payload.projects ?? []);
  };
  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      category: form.category,
      location: form.location,
      description: form.description,
      imageUrl: form.imageUrl,
      beforeImageUrl: form.beforeImageUrl,
      afterImageUrl: form.afterImageUrl,
      productsUsed: form.productsUsed.split(",").map((item) => item.trim()).filter(Boolean),
      status: form.status,
      isSample: form.isSample
    };
    const response = await fetch(form.id ? `/api/admin/projects/${form.id}` : "/api/admin/projects", {
      method: form.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) return setMessage(result.error ?? "Unable to save project.");
    setOpen(false);
    setMessage("");
    await load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this customer project?")) return;
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div>
      <AdminPageHeader eyebrow="Customer work" title="Projects & installations" description="Publish only genuine customer work with permission. Draft records remain hidden from the public project gallery." action={<AdminButton onClick={() => { setForm(emptyProject); setOpen(true); }}><Plus className="h-4 w-4" /> Add project</AdminButton>} />
      {message ? <p className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{message}</p> : null}
      {projects.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <AdminCard key={project.id} className="overflow-hidden">
              {project.imageUrl ? <div className="relative aspect-[16/9]"><Image src={project.imageUrl} alt={project.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div> : null}
              <div className="p-5">
                <div className="flex items-center justify-between gap-3"><p className="text-xs font-bold uppercase tracking-[0.12em] text-teal">{project.category}</p><span className={`status-pill ${project.status === "published" ? "success" : "warning"}`}>{project.status}</span></div>
                <h2 className="mt-2 font-display text-xl font-bold text-navy">{project.title}</h2>
                <p className="mt-2 text-xs text-slate-400">{project.location || "Location not published"}</p>
                <p className="mt-3 line-clamp-2 text-sm text-slate-500">{project.description}</p>
                <div className="mt-4 flex gap-2">
                  <AdminButton variant="secondary" onClick={() => { setForm({ id: project.id, title: project.title, category: project.category, location: project.location, description: project.description, imageUrl: project.imageUrl, beforeImageUrl: project.beforeImageUrl, afterImageUrl: project.afterImageUrl, productsUsed: project.productsUsed.join(", "), status: project.status, isSample: project.isSample }); setOpen(true); }}><Edit3 className="h-3.5 w-3.5" /> Edit</AdminButton>
                  <AdminButton variant="danger" onClick={() => remove(project.id)}><Trash2 className="h-3.5 w-3.5" /> Delete</AdminButton>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      ) : <div className="mt-8"><EmptyAdminState title="No customer projects have been added." description="Use this module after receiving genuine project photographs and permission. The public page currently shows an honest empty state." /></div>}
      {open ? (
        <Modal title={form.id ? "Edit customer project" : "Add customer project"} onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Project title</span><input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="form-field" /></label>
              <label><span className="form-label">Project category</span><input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="form-field" /></label>
            </div>
            <label><span className="form-label">Location (only with permission)</span><input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} className="form-field" /></label>
            <label><span className="form-label">Description</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="form-field min-h-28" /></label>
            <ImageUploader label="Project cover photograph" value={form.imageUrl} onChange={(imageUrl) => setForm({ ...form, imageUrl })} />
            <div className="grid gap-5 sm:grid-cols-2">
              <ImageUploader label="Before photograph" value={form.beforeImageUrl} onChange={(beforeImageUrl) => setForm({ ...form, beforeImageUrl })} />
              <ImageUploader label="After photograph" value={form.afterImageUrl} onChange={(afterImageUrl) => setForm({ ...form, afterImageUrl })} />
            </div>
            <label><span className="form-label">Products used (comma-separated)</span><input value={form.productsUsed} onChange={(event) => setForm({ ...form, productsUsed: event.target.value })} className="form-field" /></label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label><span className="form-label">Publish status</span><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as ProjectForm["status"] })} className="form-field"><option value="draft">Draft — hidden</option><option value="published">Published — public</option></select></label>
              <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy"><input type="checkbox" checked={form.isSample} onChange={(event) => setForm({ ...form, isSample: event.target.checked })} /> Mark as sample placeholder</label>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><AdminButton variant="secondary" onClick={() => setOpen(false)}>Cancel</AdminButton><SaveButton loading={saving} /></div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
