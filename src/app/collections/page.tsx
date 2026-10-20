 "use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";
import {
  BookOpen, Plus, Search, Pencil, Trash2, X, LoaderCircle,
  ImagePlus, Star, CheckCircle2, Circle, RefreshCw,
} from "lucide-react";

type CollectionStatus = "draft" | "published";
type SketchOption = {
  _id: string;
  title: string;
  slug: string;
  imageUrl?: string;
  status: "draft" | "published";
  category: string;
};
type CollectionItem = {
  _id: string;
  title: string;
  slug: string;
  description: string;
  coverImageUrl: string;
  coverImagePublicId: string;
  status: CollectionStatus;
  featured: boolean;
  order: number;
  sketchIds: string[];
  updatedAt: string;
};
type FormState = {
  title: string;
  description: string;
  coverImageUrl: string;
  coverImagePublicId: string;
  status: CollectionStatus;
  featured: boolean;
  order: string;
  sketchIds: string[];
};
const emptyForm: FormState = {
  title: "", description: "", coverImageUrl: "", coverImagePublicId: "",
  status: "draft", featured: false, order: "0", sketchIds: [],
};

const inputClass = "mt-2 w-full rounded-xl border border-[#dfe5dc] bg-white px-3.5 py-3 text-sm text-[#17231b] outline-none transition placeholder:text-[#a0aaa0] focus:border-[#214d38] focus:ring-2 focus:ring-[#214d38]/10";
const labelClass = "text-xs font-semibold uppercase tracking-[1px] text-[#68766c]";

export default function CollectionsPage() {
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [sketchOptions, setSketchOptions] = useState<SketchOption[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCollections = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ search, status: statusFilter, limit: "100" });
      const response = await fetch(`/api/collections?${query.toString()}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load collections.");
      setCollections(result.data as CollectionItem[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load collections.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  const loadSketchOptions = useCallback(async () => {
    try {
      const response = await fetch("/api/collections/sketch-options", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load sketches.");
      setSketchOptions(result.data as SketchOption[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load sketches.");
    }
  }, []);

  useEffect(() => { void loadCollections(); }, [loadCollections]);
  useEffect(() => { void loadSketchOptions(); }, [loadSketchOptions]);

  const publishedCount = useMemo(() => collections.filter((item) => item.status === "published").length, [collections]);
  const draftCount = useMemo(() => collections.filter((item) => item.status === "draft").length, [collections]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function openEdit(item: CollectionItem) {
    setEditingId(item._id);
    setForm({
      title: item.title,
      description: item.description || "",
      coverImageUrl: item.coverImageUrl || "",
      coverImagePublicId: item.coverImagePublicId || "",
      status: item.status,
      featured: item.featured,
      order: String(item.order ?? 0),
      sketchIds: Array.isArray(item.sketchIds) ? item.sketchIds.map(String) : [],
    });
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleSketch(id: string) {
    setForm((current) => ({
      ...current,
      sketchIds: current.sketchIds.includes(id)
        ? current.sketchIds.filter((item) => item !== id)
        : [...current.sketchIds, id],
    }));
  }

  async function uploadCover(file?: File) {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Cover image must be JPEG, PNG or WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Cover image must not exceed 5 MB.");
      return;
    }
    setSaving(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Cover upload failed.");
      updateField("coverImageUrl", result.data.imageUrl);
      updateField("coverImagePublicId", result.data.imagePublicId);
      setNotice("Cover image uploaded. Save the collection to keep changes.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cover upload failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      coverImageUrl: form.coverImageUrl,
      coverImagePublicId: form.coverImagePublicId,
      status: form.status,
      featured: form.featured,
      order: Math.max(0, Number(form.order) || 0),
      sketchIds: form.sketchIds,
    };
    try {
      const response = await fetch(editingId ? `/api/collections/${editingId}` : "/api/collections", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not save collection.");
      setModalOpen(false);
      setNotice(editingId ? "Collection updated successfully." : "Collection created successfully.");
      await loadCollections();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save collection.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCollection(item: CollectionItem) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/collections/${item._id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not delete collection.");
      setNotice("Collection deleted.");
      await loadCollections();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete collection.");
    }
  }

  async function toggleStatus(item: CollectionItem) {
    try {
      const response = await fetch(`/api/collections/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: item.status === "published" ? "draft" : "published" }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not change status.");
      await loadCollections();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not change status.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f7f2]">
      <AdminSidebar />
      <div className="min-h-screen lg:pl-[244px]">
        <AdminHeader />
        <main className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10">
          <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[1.8px] text-[#849087]">
                <BookOpen size={14} /> Content management
              </div>
              <h1 className="text-3xl font-semibold tracking-[-1.2px] text-[#17231b] sm:text-[34px]">Collections</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#718075]">Group related sketches into curated collections for your portfolio.</p>
            </div>
            <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#214d38] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173a29]">
              <Plus size={17} /> New collection
            </button>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Total collections" value={collections.length} />
            <StatCard label="Published" value={publishedCount} />
            <StatCard label="Drafts" value={draftCount} />
          </div>

          {notice && <div className="mb-4 rounded-xl border border-[#c9ddca] bg-[#edf6ed] px-4 py-3 text-sm text-[#214d38]">{notice}</div>}
          {error && <div className="mb-4 rounded-xl border border-[#edc7bd] bg-[#fff2ef] px-4 py-3 text-sm text-[#9a3827]">{error}</div>}

          <section className="overflow-hidden rounded-2xl border border-[#e0e5de] bg-white shadow-[0_3px_18px_rgba(23,35,27,0.03)]">
            <div className="flex flex-col gap-3 border-b border-[#e8ece6] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="relative w-full sm:max-w-[340px]">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98a298]" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search collections..." className="w-full rounded-xl border border-[#e0e5de] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#214d38]" />
              </div>
              <div className="flex items-center gap-2">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#e0e5de] bg-white px-3 py-2.5 text-sm text-[#526056] outline-none">
                  <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option>
                </select>
                <button onClick={() => { void loadCollections(); void loadSketchOptions(); }} className="inline-flex items-center gap-2 rounded-xl border border-[#e0e5de] px-3 py-2.5 text-sm text-[#526056] hover:bg-[#f6f7f2]"><RefreshCw size={15} /> Refresh</button>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#718075]"><LoaderCircle size={20} className="animate-spin" /> Loading collections...</div>
            ) : collections.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#214d38]"><BookOpen size={25} /></div>
                <h2 className="text-base font-semibold text-[#17231b]">No collections yet</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-[#7a867c]">Create your first collection and add the sketches that belong together.</p>
                <button onClick={openCreate} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#214d38] px-4 py-2.5 text-sm font-semibold text-white"><Plus size={16} /> Create collection</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left">
                  <thead className="bg-[#fafbf8] text-[10px] font-bold uppercase tracking-[1.4px] text-[#879187]">
                    <tr><th className="px-5 py-4">Collection</th><th className="px-5 py-4">Sketches</th><th className="px-5 py-4">Order</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Updated</th><th className="px-5 py-4 text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf0eb]">
                    {collections.map((item) => (
                      <tr key={item._id} className="transition hover:bg-[#fbfcf9]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#edf0e8] text-[#8a988b]">
                              {item.coverImageUrl ? <Image src={item.coverImageUrl} alt={item.title} fill sizes="64px" className="object-cover" unoptimized /> : <ImagePlus size={20} />}
                            </div>
                            <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#243128]">{item.title}</p><p className="mt-1 truncate text-xs text-[#8a958b]">/{item.slug}</p>{item.featured && <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#a86a2c]"><Star size={11} fill="currentColor" /> Featured</span>}</div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm text-[#68766c]">{item.sketchIds?.length ?? 0} sketches</td>
                        <td className="px-5 py-4 text-sm text-[#68766c]">{item.order}</td>
                        <td className="px-5 py-4"><button onClick={() => void toggleStatus(item)} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.status === "published" ? "bg-[#e8f4e8] text-[#2d713f]" : "bg-[#f4eee4] text-[#936b35]"}`}>{item.status === "published" ? "Published" : "Draft"}</button></td>
                        <td className="px-5 py-4 text-xs text-[#879187]">{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "—"}</td>
                        <td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`} className="rounded-lg border border-[#e0e5de] p-2 text-[#5c6c60] hover:bg-[#f0f4ed]"><Pencil size={15} /></button><button onClick={() => void deleteCollection(item)} aria-label={`Delete ${item.title}`} className="rounded-lg border border-[#f0d8d2] p-2 text-[#b24a37] hover:bg-[#fff1ee]"><Trash2 size={15} /></button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#122017]/45 p-4 py-8 backdrop-blur-[2px] sm:items-center">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#e8ece6] px-5 py-4 sm:px-7">
              <div><h2 className="text-xl font-semibold text-[#17231b]">{editingId ? "Edit collection" : "Create collection"}</h2><p className="mt-1 text-sm text-[#7b887e]">Set the collection details and choose its sketches.</p></div>
              <button onClick={() => setModalOpen(false)} aria-label="Close modal" className="rounded-lg p-2 text-[#738075] hover:bg-[#f3f5f1]"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="max-h-[calc(100vh-170px)] space-y-6 overflow-y-auto px-5 py-6 sm:px-7">
              {error && <div className="rounded-xl border border-[#edc7bd] bg-[#fff2ef] px-4 py-3 text-sm text-[#9a3827]">{error}</div>}
              {notice && <div className="rounded-xl border border-[#c9ddca] bg-[#edf6ed] px-4 py-3 text-sm text-[#214d38]">{notice}</div>}
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>Collection title <span className="text-[#b24a37]">*</span><input required maxLength={100} value={form.title} onChange={(e) => updateField("title", e.target.value)} placeholder="e.g. Botanical Studies" className={inputClass} /></label>
                <label className={labelClass}>Display order<input type="number" min="0" value={form.order} onChange={(e) => updateField("order", e.target.value)} className={inputClass} /><span className="mt-1 block normal-case tracking-normal text-[#929d93]">Lower numbers appear first.</span></label>
              </div>
              <label className={`${labelClass} block`}>Description<textarea rows={3} maxLength={2000} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="A short introduction to this collection..." className={inputClass} /></label>

              <div>
                <p className={labelClass}>Cover image</p>
                <div className="mt-2 grid gap-4 sm:grid-cols-[180px_1fr]">
                  <div className="relative flex min-h-32 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#d5ddd3] bg-[#f6f7f2]">
                    {form.coverImageUrl ? <Image src={form.coverImageUrl} alt="Collection cover preview" fill sizes="180px" className="object-cover" unoptimized /> : <div className="flex flex-col items-center gap-2 text-xs text-[#8b978c]"><ImagePlus size={24} /> No cover selected</div>}
                  </div>
                  <div className="flex flex-col items-start justify-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#dfe5dc] px-4 py-2.5 text-sm font-semibold text-[#435247] hover:bg-[#f6f7f2]"><ImagePlus size={16} /> {saving ? "Uploading..." : "Upload cover"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={saving} onChange={(e) => { void uploadCover(e.target.files?.[0]); e.currentTarget.value = ""; }} /></label>
                    <p className="max-w-sm text-xs leading-5 text-[#8a958b]">JPEG, PNG or WebP, maximum 5 MB. Uses the existing Cloudinary upload API.</p>
                    {form.coverImageUrl && <button type="button" onClick={() => { updateField("coverImageUrl", ""); updateField("coverImagePublicId", ""); }} className="text-xs font-semibold text-[#b24a37]">Remove cover</button>}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between"><p className={labelClass}>Choose sketches</p><span className="text-xs text-[#849087]">{form.sketchIds.length} selected</span></div>
                {sketchOptions.length === 0 ? <p className="rounded-xl bg-[#f6f7f2] p-4 text-sm text-[#849087]">No sketches available yet. Add sketches in Sketches first.</p> : (
                  <div className="grid max-h-64 gap-2 overflow-y-auto rounded-xl border border-[#e4e9e1] p-2 sm:grid-cols-2">
                    {sketchOptions.map((sketch) => {
                      const selected = form.sketchIds.includes(sketch._id);
                      return <button type="button" key={sketch._id} onClick={() => toggleSketch(sketch._id)} className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${selected ? "border-[#9ab69c] bg-[#edf5ec]" : "border-transparent hover:bg-[#f6f7f2]"}`}>
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#e9eee6] text-[#879187]">{sketch.imageUrl ? <Image src={sketch.imageUrl} alt="" fill sizes="48px" className="object-cover" unoptimized /> : <ImagePlus size={16} />}</div>
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-[#28362c]">{sketch.title}</span><span className="mt-1 block text-[11px] text-[#879187]">{sketch.category} · {sketch.status}</span></span>
                        {selected ? <CheckCircle2 size={17} className="shrink-0 text-[#214d38]" /> : <Circle size={17} className="shrink-0 text-[#b3bdb2]" />}
                      </button>;
                    })}
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>Publication status<select value={form.status} onChange={(e) => updateField("status", e.target.value as CollectionStatus)} className={inputClass}><option value="draft">Draft</option><option value="published">Published</option></select></label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#e0e5de] p-4"><input type="checkbox" checked={form.featured} onChange={(e) => updateField("featured", e.target.checked)} className="h-4 w-4 accent-[#214d38]" /><span><span className="block text-sm font-semibold text-[#354438]">Featured collection</span><span className="mt-1 block text-xs text-[#879187]">Mark this collection for featured placements.</span></span><Star size={17} className="ml-auto text-[#c38b4c]" /></label>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-[#e8ece6] pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#dfe5dc] px-5 py-3 text-sm font-semibold text-[#59675c] hover:bg-[#f6f7f2]">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#214d38] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173a29] disabled:opacity-60">{saving && <LoaderCircle size={16} className="animate-spin" />}{editingId ? "Save changes" : "Create collection"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return <div className="rounded-2xl border border-[#e0e5de] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-[1px] text-[#849087]">{label}</p><p className="mt-3 text-3xl font-semibold tracking-[-1px] text-[#214d38]">{value}</p></div>;
}
