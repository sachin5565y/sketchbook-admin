"use client";

import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown, ArrowLeft, ArrowUp, Check, CheckCircle2, ChevronDown, Eye,
  FileImage, GripVertical, ImagePlus, LoaderCircle, Monitor, PanelsTopLeft,
  Save, Smartphone, Sparkles, UploadCloud, X,
} from "lucide-react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";

type SectionKey = "hero" | "intro" | "featured" | "collections" | "contact";
type HomepageSection = { key: SectionKey; title: string; visible: boolean; order: number };
type SketchOption = { _id: string; title: string; slug: string; category: string; imageUrl?: string; status?: string; featured?: boolean };
type HomepageForm = {
  status: "draft" | "published";
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  heroImageUrl: string;
  heroImagePublicId: string;
  introTitle: string;
  introDescription: string;
  featuredTitle: string;
  featuredDescription: string;
  featuredSketchIds: string[];
  sections: HomepageSection[];
};

type ApiResponse = { success?: boolean; message?: string; data?: Partial<HomepageForm>; sketches?: SketchOption[] };

const defaultForm: HomepageForm = {
  status: "draft",
  heroEyebrow: "SKETCHBOOK STUDIO",
  heroTitle: "Art that tells a story.",
  heroDescription: "A collection of sketches, studies and little moments captured on paper.",
  primaryButtonText: "Explore the work",
  primaryButtonLink: "/sketches",
  heroImageUrl: "",
  heroImagePublicId: "",
  introTitle: "A practice of noticing.",
  introDescription: "Small observations, quiet studies and everyday inspiration — collected one drawing at a time.",
  featuredTitle: "Selected works",
  featuredDescription: "A few pieces from the sketchbook, chosen to share with you.",
  featuredSketchIds: [],
  sections: [
    { key: "hero", title: "Hero section", visible: true, order: 0 },
    { key: "intro", title: "Introduction", visible: true, order: 1 },
    { key: "featured", title: "Featured artwork", visible: true, order: 2 },
    { key: "collections", title: "Collections", visible: true, order: 3 },
    { key: "contact", title: "Contact callout", visible: true, order: 4 },
  ],
};

const fieldClass = "mt-2 w-full rounded-xl border border-[#dfe5dd] bg-white px-3.5 py-3 text-sm text-[#17231b] outline-none transition placeholder:text-[#a0aaa0] focus:border-[#72947c] focus:ring-4 focus:ring-[#214d38]/[0.07]";
const labelClass = "text-xs font-semibold text-[#3c4a3f]";

export default function HomepageCmsPage() {
  const [form, setForm] = useState<HomepageForm>(defaultForm);
  const [sketches, setSketches] = useState<SketchOption[]>([]);
  const [activeTab, setActiveTab] = useState<"content" | "sections" | "artwork">("content");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<"draft" | "published" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(true);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);

  const orderedSections = useMemo(() => [...form.sections].sort((a, b) => a.order - b.order), [form.sections]);
  const selectedSketches = useMemo(() => form.featuredSketchIds.map((id) => sketches.find((item) => item._id === id)).filter((item): item is SketchOption => Boolean(item)), [form.featuredSketchIds, sketches]);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/homepage", { cache: "no-store" });
      const result = (await response.json()) as ApiResponse;
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to load homepage settings.");
      setForm({ ...defaultForm, ...(result.data ?? {}), sections: Array.isArray(result.data?.sections) ? result.data.sections : defaultForm.sections, featuredSketchIds: Array.isArray(result.data?.featuredSketchIds) ? result.data.featuredSketchIds : [] } as HomepageForm);
      setSketches(Array.isArray(result.sketches) ? result.sketches : []);
      setDirty(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load homepage settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadSettings(); }, [loadSettings]);

  function updateField<K extends keyof HomepageForm>(key: K, value: HomepageForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setMessage("");
  }

  function updateSection(key: SectionKey, patch: Partial<HomepageSection>) {
    setForm((current) => ({ ...current, sections: current.sections.map((section) => section.key === key ? { ...section, ...patch } : section) }));
    setDirty(true);
    setMessage("");
  }

  function moveSection(key: SectionKey, direction: -1 | 1) {
    const items = [...orderedSections];
    const index = items.findIndex((item) => item.key === key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    setForm((current) => ({ ...current, sections: items.map((item, order) => ({ ...item, order })) }));
    setDirty(true);
  }

  async function uploadHeroImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!(["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      setError("Please upload a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }
    setUploading(true);
    setError("");
    setMessage("");
    try {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.imageUrl) throw new Error(result.message || "Image upload failed.");
      setForm((current) => ({ ...current, heroImageUrl: result.data.imageUrl, heroImagePublicId: result.data.imagePublicId ?? "" }));
      setDirty(true);
      setMessage("Hero image uploaded. Save your changes to keep it.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function save(status: "draft" | "published") {
    setSaving(status);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, status }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to save homepage.");
      if (result.data) setForm((current) => ({ ...current, ...result.data, status }));
      setDirty(false);
      setMessage(result.message || (status === "published" ? "Homepage published." : "Draft saved."));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save homepage.");
    } finally {
      setSaving(null);
    }
  }

  function toggleSketch(id: string) {
    const current = form.featuredSketchIds;
    updateField("featuredSketchIds", current.includes(id) ? current.filter((item) => item !== id) : [...current, id].slice(0, 8));
  }

  return (
    <div className="min-h-screen bg-[#f6f7f2]">
      <AdminSidebar />
      <div className="min-h-screen lg:pl-[244px]">
        <AdminHeader />
        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 md:px-8 md:py-8">
          <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
            <div>
              <Link href="/" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#78847a] hover:text-[#214d38]"><ArrowLeft size={14} /> Back to overview</Link>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e6eee6] text-[#214d38]"><PanelsTopLeft size={21} /></div>
                <div>
                  <p className="text-[10px] font-bold tracking-[1.8px] text-[#89948a]">WEBSITE CONTENT</p>
                  <h1 className="mt-0.5 text-2xl font-bold tracking-[-1px] text-[#17231b] md:text-[30px]">Homepage builder</h1>
                </div>
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#748076]">Shape the first impression of your portfolio. Update copy, choose artwork and arrange homepage sections.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-wide ${form.status === "published" ? "bg-[#e6eee6] text-[#214d38]" : "bg-[#f8ecdf] text-[#99652f]"}`}><span className={`h-1.5 w-1.5 rounded-full ${form.status === "published" ? "bg-[#438357]" : "bg-[#d69257]"}`} />{form.status === "published" ? "Published" : "Draft"}</span>
              <button type="button" onClick={() => setPreview((value) => !value)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dfe5dd] bg-white px-3.5 text-xs font-semibold text-[#465448] hover:bg-[#f8faf6]"><Eye size={15} /> {preview ? "Hide preview" : "Show preview"}</button>
              <button type="button" onClick={() => void save("draft")} disabled={loading || saving !== null || uploading} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dfe5dd] bg-white px-4 text-xs font-semibold text-[#214d38] hover:bg-[#f8faf6] disabled:opacity-50"><Save size={15} />{saving === "draft" ? "Saving…" : "Save draft"}</button>
              <button type="button" onClick={() => void save("published")} disabled={loading || saving !== null || uploading} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#214d38] px-4 text-xs font-semibold text-white transition hover:bg-[#173a29] disabled:opacity-50">{saving === "published" ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />}{saving === "published" ? "Publishing…" : "Publish"}</button>
            </div>
          </div>

          {(message || error) && <div role={error ? "alert" : "status"} className={`mt-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${error ? "border-red-200 bg-red-50 text-red-700" : "border-[#cddfd0] bg-[#edf5ed] text-[#214d38]"}`}>{error ? <X size={17} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={17} className="mt-0.5 shrink-0" />}<span className="flex-1">{error || message}</span><button type="button" onClick={() => { setError(""); setMessage(""); }} aria-label="Dismiss message"><X size={15} /></button></div>}

          <div className={`mt-7 grid items-start gap-6 ${preview ? "2xl:grid-cols-[minmax(0,1fr)_minmax(410px,0.92fr)]" : "grid-cols-1"}`}>
            <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e0e5de] bg-white shadow-[0_4px_20px_rgba(23,35,27,0.025)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0eb] px-5 py-4 md:px-6">
                <div><h2 className="text-sm font-bold text-[#17231b]">Homepage content</h2><p className="mt-1 text-xs text-[#89948a]">Edit and organize what visitors see</p></div>
                {dirty && <span className="rounded-full bg-[#fff3e7] px-2.5 py-1 text-[10px] font-bold text-[#a76c36]">UNSAVED CHANGES</span>}
              </div>
              <div className="flex gap-1 overflow-x-auto border-b border-[#edf0eb] px-4 pt-3 md:px-5">
                {([{ key: "content", label: "Content" }, { key: "sections", label: "Sections" }, { key: "artwork", label: "Featured artwork" }] as const).map((tab) => <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)} className={`shrink-0 rounded-t-lg border-b-2 px-4 py-3 text-xs font-semibold transition ${activeTab === tab.key ? "border-[#214d38] text-[#214d38]" : "border-transparent text-[#879187] hover:text-[#465448]"}`}>{tab.label}</button>)}
              </div>

              {loading ? <div className="flex min-h-[380px] items-center justify-center gap-3 text-sm text-[#78847a]"><LoaderCircle className="animate-spin" size={20} /> Loading homepage settings…</div> : <div className="p-5 md:p-6">
                {activeTab === "content" && <div className="space-y-7">
                  <div>
                    <div className="mb-4 flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e6eee6] text-[#214d38]"><Sparkles size={15} /></span><div><h3 className="text-sm font-bold text-[#17231b]">Hero section</h3><p className="mt-0.5 text-xs text-[#89948a]">The headline visitors notice first</p></div></div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className={labelClass}>Eyebrow text<input className={fieldClass} maxLength={100} value={form.heroEyebrow} onChange={(e) => updateField("heroEyebrow", e.target.value)} placeholder="SKETCHBOOK STUDIO" /></label>
                      <label className={labelClass}>Main button text<input className={fieldClass} maxLength={60} value={form.primaryButtonText} onChange={(e) => updateField("primaryButtonText", e.target.value)} placeholder="Explore the work" /></label>
                    </div>
                    <label className={`${labelClass} mt-4 block`}>Hero heading<input className={fieldClass} maxLength={160} value={form.heroTitle} onChange={(e) => updateField("heroTitle", e.target.value)} placeholder="Art that tells a story." /></label>
                    <label className={`${labelClass} mt-4 block`}>Supporting description<textarea className={`${fieldClass} min-h-[104px] resize-y`} maxLength={600} value={form.heroDescription} onChange={(e) => updateField("heroDescription", e.target.value)} placeholder="A short introduction to your creative work…" /></label>
                    <label className={`${labelClass} mt-4 block`}>Button link<input className={fieldClass} maxLength={200} value={form.primaryButtonLink} onChange={(e) => updateField("primaryButtonLink", e.target.value)} placeholder="/sketches" /><span className="mt-1.5 block text-[11px] font-normal text-[#89948a]">Use an internal path like /sketches or a full https:// URL.</span></label>
                  </div>

                  <div className="border-t border-[#edf0eb] pt-6">
                    <div className="mb-4 flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f8ecdf] text-[#a76c36]"><FileImage size={15} /></span><div><h3 className="text-sm font-bold text-[#17231b]">Hero image</h3><p className="mt-0.5 text-xs text-[#89948a]">Upload a visual for the top of your homepage</p></div></div>
                    <div className="rounded-2xl border border-dashed border-[#d6dfd5] bg-[#fafbf8] p-4">
                      {form.heroImageUrl ? <div className="relative overflow-hidden rounded-xl bg-[#e7e7df]">
                        {/* Remote images are uploaded by the existing Cloudinary API. */}
                        <img src={form.heroImageUrl} alt="Homepage hero preview" className="h-48 w-full object-cover" />
                        <button type="button" onClick={() => { updateField("heroImageUrl", ""); updateField("heroImagePublicId", ""); }} className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-[#9b3f35] shadow-sm"><X size={14} /> Remove</button>
                      </div> : <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-xl text-center hover:bg-[#f4f7f1]">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e6eee6] text-[#214d38]"><UploadCloud size={21} /></span><span className="mt-3 text-sm font-semibold text-[#344337]">{uploading ? "Uploading image…" : "Click to upload hero image"}</span><span className="mt-1 text-xs text-[#89948a]">JPG, PNG or WebP · Max 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={uploadHeroImage} disabled={uploading} />
                      </label>}
                    </div>
                  </div>

                  <div className="border-t border-[#edf0eb] pt-6">
                    <div className="mb-4"><h3 className="text-sm font-bold text-[#17231b]">Introduction section</h3><p className="mt-1 text-xs text-[#89948a]">A little more about your creative practice</p></div>
                    <label className={labelClass}>Section heading<input className={fieldClass} maxLength={160} value={form.introTitle} onChange={(e) => updateField("introTitle", e.target.value)} /></label>
                    <label className={`${labelClass} mt-4 block`}>Introduction copy<textarea className={`${fieldClass} min-h-[112px] resize-y`} maxLength={1200} value={form.introDescription} onChange={(e) => updateField("introDescription", e.target.value)} /></label>
                  </div>

                  <div className="border-t border-[#edf0eb] pt-6">
                    <div className="mb-4"><h3 className="text-sm font-bold text-[#17231b]">Featured artwork section</h3><p className="mt-1 text-xs text-[#89948a]">The title and description shown above selected pieces</p></div>
                    <label className={labelClass}>Section heading<input className={fieldClass} maxLength={160} value={form.featuredTitle} onChange={(e) => updateField("featuredTitle", e.target.value)} /></label>
                    <label className={`${labelClass} mt-4 block`}>Supporting copy<textarea className={`${fieldClass} min-h-[90px] resize-y`} maxLength={600} value={form.featuredDescription} onChange={(e) => updateField("featuredDescription", e.target.value)} /></label>
                    <button type="button" onClick={() => setActiveTab("artwork")} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#dfe5dd] px-3.5 py-2.5 text-xs font-semibold text-[#214d38] hover:bg-[#f5f8f3]">Choose featured artwork <ChevronDown size={14} /></button>
                  </div>
                </div>}

                {activeTab === "sections" && <div>
                  <div className="mb-5"><h3 className="text-sm font-bold text-[#17231b]">Section visibility & order</h3><p className="mt-1 text-xs leading-5 text-[#89948a]">Toggle sections on or off. Use the arrows to change the order they appear in.</p></div>
                  <div className="space-y-3">{orderedSections.map((section, index) => <div key={section.key} className="flex items-center gap-3 rounded-xl border border-[#e5e9e2] p-3.5">
                    <GripVertical size={17} className="shrink-0 text-[#b0b9b0]" />
                    <div className="flex min-w-0 flex-1 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3f5f0] text-xs font-bold text-[#7b877d]">{index + 1}</span><div className="min-w-0 flex-1"><input aria-label={`${section.title} section title`} className="w-full bg-transparent text-sm font-semibold text-[#344337] outline-none" value={section.title} maxLength={80} onChange={(e) => updateSection(section.key, { title: e.target.value })} /><p className="mt-1 text-[10px] uppercase tracking-wide text-[#9ba49b]">{section.key}</p></div></div>
                    <div className="flex items-center gap-1"><button type="button" aria-label={`Move ${section.title} up`} onClick={() => moveSection(section.key, -1)} disabled={index === 0} className="rounded-lg p-2 text-[#78847a] hover:bg-[#f3f5f0] disabled:opacity-30"><ArrowUp size={15} /></button><button type="button" aria-label={`Move ${section.title} down`} onClick={() => moveSection(section.key, 1)} disabled={index === orderedSections.length - 1} className="rounded-lg p-2 text-[#78847a] hover:bg-[#f3f5f0] disabled:opacity-30"><ArrowDown size={15} /></button></div>
                    <button type="button" role="switch" aria-checked={section.visible} aria-label={`${section.visible ? "Hide" : "Show"} ${section.title}`} onClick={() => updateSection(section.key, { visible: !section.visible })} className={`relative h-6 w-11 shrink-0 rounded-full transition ${section.visible ? "bg-[#214d38]" : "bg-[#cbd2c9]"}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${section.visible ? "left-[22px]" : "left-0.5"}`} /></button>
                  </div>)}</div>
                  <div className="mt-5 rounded-xl bg-[#f6f7f2] p-4 text-xs leading-5 text-[#748076]">Hidden sections stay saved in the CMS. They can be turned back on at any time. The order is saved when you save or publish.</div>
                </div>}

                {activeTab === "artwork" && <div>
                  <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h3 className="text-sm font-bold text-[#17231b]">Choose featured artwork</h3><p className="mt-1 text-xs leading-5 text-[#89948a]">Select up to 8 published sketches. The selection order is preserved.</p></div><span className="w-fit rounded-full bg-[#e6eee6] px-3 py-1.5 text-[10px] font-bold text-[#214d38]">{form.featuredSketchIds.length} / 8 selected</span></div>
                  {sketches.length === 0 ? <div className="rounded-2xl border border-dashed border-[#dfe5dd] px-5 py-12 text-center"><ImagePlus size={24} className="mx-auto text-[#a0aaa0]" /><p className="mt-3 text-sm font-semibold text-[#465448]">No published sketches found</p><p className="mt-1 text-xs text-[#89948a]">Publish some artwork in Sketches before featuring it here.</p><Link href="/sketches" className="mt-4 inline-flex rounded-xl bg-[#214d38] px-4 py-2.5 text-xs font-semibold text-white">Open sketches</Link></div> : <div className="grid gap-3 sm:grid-cols-2">{sketches.map((sketch) => { const selected = form.featuredSketchIds.includes(sketch._id); return <button key={sketch._id} type="button" onClick={() => toggleSketch(sketch._id)} disabled={!selected && form.featuredSketchIds.length >= 8} className={`group overflow-hidden rounded-xl border text-left transition ${selected ? "border-[#214d38] ring-2 ring-[#214d38]/10" : "border-[#e2e7df] hover:border-[#b5c5b5] disabled:opacity-40"}`}><div className="relative h-32 bg-[#f0f1eb]">{sketch.imageUrl ? <img src={sketch.imageUrl} alt={sketch.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : <div className="flex h-full items-center justify-center text-[#b0b9b0]"><FileImage size={28} /></div>}<span className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full ${selected ? "bg-[#214d38] text-white" : "bg-white/90 text-transparent ring-1 ring-[#dfe5dd]"}`}>{selected && <Check size={14} />}</span></div><div className="p-3"><p className="truncate text-xs font-bold text-[#344337]">{sketch.title}</p><p className="mt-1 text-[10px] text-[#89948a]">{sketch.category || "Uncategorised"}</p></div></button>; })}</div>}
                  {selectedSketches.length > 0 && <div className="mt-5 rounded-xl bg-[#f6f7f2] p-4"><p className="text-xs font-bold text-[#465448]">Selected order</p><div className="mt-3 flex flex-wrap gap-2">{selectedSketches.map((sketch, index) => <span key={sketch._id} className="inline-flex items-center gap-2 rounded-lg border border-[#dfe5dd] bg-white px-2.5 py-2 text-[11px] text-[#465448]"><span className="font-bold text-[#214d38]">{index + 1}</span>{sketch.title}<button type="button" aria-label={`Remove ${sketch.title}`} onClick={() => toggleSketch(sketch._id)} className="text-[#9ba49b] hover:text-red-600"><X size={13} /></button></span>)}</div></div>}
                </div>}
              </div>}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0eb] bg-[#fcfdfa] px-5 py-4 md:px-6"><p className="text-[11px] text-[#89948a]">{dirty ? "You have unsaved changes." : "Your latest changes are saved."}</p><div className="flex items-center gap-2"><button type="button" onClick={() => void loadSettings()} disabled={loading || saving !== null || uploading} className="rounded-xl px-3 py-2.5 text-xs font-semibold text-[#78847a] hover:bg-[#f0f3ed] disabled:opacity-50">Discard changes</button><button type="button" onClick={() => void save("draft")} disabled={loading || saving !== null || uploading} className="inline-flex items-center gap-2 rounded-xl bg-[#214d38] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#173a29] disabled:opacity-50"><Save size={14} />Save changes</button></div></div>
            </section>

            {preview && <aside className="min-w-0 overflow-hidden rounded-2xl border border-[#e0e5de] bg-white shadow-[0_4px_20px_rgba(23,35,27,0.025)] 2xl:sticky 2xl:top-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0eb] px-5 py-4"><div><h2 className="text-sm font-bold text-[#17231b]">Live preview</h2><p className="mt-1 text-xs text-[#89948a]">A preview of your content layout</p></div><div className="flex items-center rounded-lg bg-[#f3f5f0] p-1"><button type="button" onClick={() => setMobilePreview(false)} aria-label="Desktop preview" className={`rounded-md p-2 ${!mobilePreview ? "bg-white text-[#214d38] shadow-sm" : "text-[#89948a]"}`}><Monitor size={15} /></button><button type="button" onClick={() => setMobilePreview(true)} aria-label="Mobile preview" className={`rounded-md p-2 ${mobilePreview ? "bg-white text-[#214d38] shadow-sm" : "text-[#89948a]"}`}><Smartphone size={15} /></button></div></div>
              <div className="admin-scrollbar max-h-[800px] overflow-auto bg-[#edeFE8] p-3 sm:p-5"><div className={`mx-auto overflow-hidden rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] shadow-sm transition-all ${mobilePreview ? "max-w-[310px]" : "max-w-[720px]"}`}>
                <div className="flex h-12 items-center justify-between border-b border-[#ecebe4] bg-[#fbfaf6] px-4 sm:px-6"><span className="text-xs font-bold tracking-[-0.4px] text-[#26372b]">sketchbook<span className="text-[#d69257]">.</span></span><div className="flex gap-3 text-[8px] text-[#68766c]"><span>Work</span>{!mobilePreview && <><span>About</span><span>Contact</span></>}</div></div>
                {orderedSections.filter((section) => section.visible).map((section) => <div key={section.key}>
                  {section.key === "hero" && <div className={`grid ${mobilePreview ? "grid-cols-1" : "grid-cols-[1.05fr_0.95fr]"}`}><div className="flex flex-col justify-center px-5 py-8 sm:px-7 sm:py-10"><p className="text-[7px] font-bold tracking-[1.6px] text-[#849087]">{form.heroEyebrow || "SKETCHBOOK STUDIO"}</p><h3 className="mt-3 whitespace-pre-line font-serif text-[25px] leading-[1.12] tracking-[-1px] text-[#25382a] sm:text-[32px]">{form.heroTitle || "Your headline goes here"}</h3><p className="mt-3 text-[9px] leading-[1.8] text-[#78847a]">{form.heroDescription || "Your supporting description will appear here."}</p><span className="mt-5 inline-flex w-fit items-center rounded-md bg-[#214d38] px-3 py-2 text-[8px] font-semibold text-white">{form.primaryButtonText || "Explore the work"} ↗</span></div><div className={`min-h-[170px] bg-[#e8e6dc] ${mobilePreview ? "order-first h-[190px]" : ""}`}>{form.heroImageUrl ? <img src={form.heroImageUrl} alt="Hero" className="h-full min-h-[170px] w-full object-cover" /> : <div className="flex h-full min-h-[170px] flex-col items-center justify-center bg-[radial-gradient(ellipse_at_35%_30%,#f8f1e4_0%,#d9dfd1_48%,#b6c6b2_100%)] p-5 text-center"><Sparkles size={24} className="text-[#788b77]" /><p className="mt-3 text-[8px] font-semibold tracking-wide text-[#5d705e]">HERO IMAGE</p><p className="mt-1 text-[7px] text-[#6e7b6b]">Upload artwork to preview it here</p></div>}</div></div>}
                  {section.key === "intro" && <div className="border-t border-[#ecebe4] px-5 py-7 text-center sm:px-10"><p className="text-[7px] font-bold tracking-[1.5px] text-[#a76c36]">A LITTLE INTRODUCTION</p><h3 className="mt-2 font-serif text-[21px] text-[#25382a]">{form.introTitle || "Introduction heading"}</h3><p className="mx-auto mt-3 max-w-[390px] text-[8px] leading-[1.9] text-[#78847a]">{form.introDescription || "Your introduction will appear here."}</p></div>}
                  {section.key === "featured" && <div className="border-t border-[#ecebe4] px-4 py-6 sm:px-6"><div className="mb-4 text-center"><h3 className="font-serif text-[21px] text-[#25382a]">{form.featuredTitle || "Selected works"}</h3><p className="mt-1 text-[8px] text-[#78847a]">{form.featuredDescription}</p></div>{selectedSketches.length ? <div className={`grid gap-2 ${mobilePreview ? "grid-cols-2" : "grid-cols-3"}`}>{selectedSketches.slice(0, mobilePreview ? 4 : 6).map((sketch) => <div key={sketch._id} className="overflow-hidden rounded-md bg-[#e6e7df]"><div className="h-[85px] sm:h-[115px]">{sketch.imageUrl ? <img src={sketch.imageUrl} alt={sketch.title} className="h-full w-full object-cover" /> : <div className="h-full bg-[linear-gradient(135deg,#e8d9c8,#d3ddcf)]" />}</div><p className="truncate px-2 py-2 text-[8px] font-semibold text-[#344337]">{sketch.title}</p></div>)}</div> : <div className="grid grid-cols-3 gap-2">{[1, 2, 3].map((i) => <div key={i} className={`h-[90px] rounded-md ${i === 1 ? "bg-[linear-gradient(135deg,#e4d7c5,#b9c7b5)]" : i === 2 ? "bg-[linear-gradient(135deg,#d9e0d5,#c5b4a6)]" : "bg-[linear-gradient(135deg,#e5d9db,#c4d0c2)]"}`} />)}</div>}</div>}
                  {section.key === "collections" && <div className="border-t border-[#ecebe4] bg-[#f4f2eb] px-5 py-6 text-center"><h3 className="font-serif text-[19px] text-[#25382a]">Explore collections</h3><p className="mt-2 text-[8px] text-[#78847a]">A curated way to browse the sketchbook.</p><div className="mx-auto mt-4 grid max-w-[360px] grid-cols-2 gap-2"><div className="h-16 rounded-md bg-[#d7dfd2]"/><div className="h-16 rounded-md bg-[#e7d9c9]"/></div></div>}
                  {section.key === "contact" && <div className="border-t border-[#ecebe4] bg-[#214d38] px-5 py-7 text-center"><p className="text-[7px] font-bold tracking-[1.5px] text-[#d4dfd2]">LET&apos;S CONNECT</p><h3 className="mt-2 font-serif text-[20px] text-white">Have a project in mind?</h3><p className="mt-2 text-[8px] text-[#d4dfd2]">I&apos;d love to hear about it.</p><span className="mt-4 inline-flex rounded-md bg-white px-3 py-2 text-[8px] font-semibold text-[#214d38]">Get in touch ↗</span></div>}
                </div>)}
                <div className="border-t border-[#ecebe4] px-5 py-3 text-center text-[7px] text-[#89948a]">© Sketchbook Studio · Made with care</div>
              </div></div>
              <div className="flex items-center gap-2 border-t border-[#edf0eb] px-5 py-3 text-[10px] text-[#89948a]"><Eye size={13} /> Preview updates as you edit. Save or publish to persist your changes.</div>
            </aside>}
          </div>
        </main>
      </div>
    </div>
  );
}
