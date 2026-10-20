"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  UserRound,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";

type AboutContent = {
  pageTitle: string;
  introduction: string;
  description: string;
  image: string;
  imagePublicId: string;
  skills: string[];
  isPublished: boolean;
};

const emptyAbout: AboutContent = {
  pageTitle: "About me",
  introduction: "A little about the person behind the sketchbook.",
  description: "Share your story, creative process, and what inspires your work.",
  image: "",
  imagePublicId: "",
  skills: ["Illustration", "Portraits", "Visual storytelling"],
  isPublished: false,
};

const inputClass =
  "w-full rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm text-[#17231b] outline-none transition placeholder:text-[#a0aaa0] focus:border-[#6b9275] focus:ring-4 focus:ring-[#e6eee6]";
const labelClass = "mb-2 block text-sm font-semibold text-[#344238]";

export default function AboutPage() {
  const [about, setAbout] = useState<AboutContent>(emptyAbout);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadAbout() {
      try {
        const response = await fetch("/api/about", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load About content.");
        }
        if (!cancelled && result.data) {
          setAbout({ ...emptyAbout, ...result.data, skills: Array.isArray(result.data.skills) ? result.data.skills : [] });
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load About content.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadAbout();
    return () => { cancelled = true; };
  }, []);

  function updateField<K extends keyof AboutContent>(key: K, value: AboutContent[K]) {
    setAbout((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setMessage("");
    setError("");
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (! ["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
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
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body: formData });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.imageUrl) {
        throw new Error(result.message || "Image upload failed.");
      }
      setAbout((current) => ({
        ...current,
        image: result.data.imageUrl,
        imagePublicId: result.data.imagePublicId || "",
      }));
      setDirty(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function updateSkill(index: number, value: string) {
    setAbout((current) => ({
      ...current,
      skills: current.skills.map((skill, i) => (i === index ? value : skill)),
    }));
    setDirty(true);
    setMessage("");
  }

  function addSkill() {
    if (about.skills.length >= 20) {
      setError("You can add up to 20 skills.");
      return;
    }
    setAbout((current) => ({ ...current, skills: [...current.skills, ""] }));
    setDirty(true);
    setError("");
  }

  function removeSkill(index: number) {
    setAbout((current) => ({ ...current, skills: current.skills.filter((_, i) => i !== index) }));
    setDirty(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    const payload: AboutContent = {
      ...about,
      pageTitle: about.pageTitle.trim(),
      introduction: about.introduction.trim(),
      description: about.description.trim(),
      image: about.image.trim(),
      imagePublicId: about.imagePublicId.trim(),
      skills: about.skills.map((skill) => skill.trim()).filter(Boolean),
    };
    try {
      const response = await fetch("/api/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not save About content.");
      setAbout({ ...emptyAbout, ...result.data });
      setDirty(false);
      setMessage(payload.isPublished ? "About page published successfully." : "Draft saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save About content.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f7f2]"><AdminSidebar /><div className="lg:pl-[244px]"><AdminHeader /><main className="mx-auto max-w-[1500px] px-5 py-10 md:px-8"><div className="flex items-center gap-3 rounded-2xl border border-[#e0e5de] bg-white p-8 text-sm text-[#68766c]"><LoaderCircle className="animate-spin" size={18} /> Loading About page settings…</div></main></div></div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7f2]">
      <AdminSidebar />
      <div className="min-h-screen lg:pl-[244px]">
        <AdminHeader />
        <main className="mx-auto max-w-[1500px] px-5 py-7 md:px-8 md:py-9">
          <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#89948a]">SITE CONTENT / ABOUT PAGE</p>
              <h1 className="text-3xl font-semibold tracking-[-1px] text-[#17231b]">About page</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#68766c]">Tell visitors who you are, what inspires your work, and the skills behind your creative practice.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${about.isPublished ? "bg-[#e6eee6] text-[#214d38]" : "bg-[#f8ecdf] text-[#9a642e]"}`}>
                <span className={`h-2 w-2 rounded-full ${about.isPublished ? "bg-[#4e865d]" : "bg-[#d69257]"}`} />
                {about.isPublished ? "Published" : "Draft"}
              </span>
              <button type="button" onClick={() => window.open(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001/about", "_blank", "noopener,noreferrer")} className="inline-flex items-center gap-2 rounded-xl border border-[#dfe5dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#344238] hover:bg-[#f8faf6]"><ExternalLink size={16} /> View website</button>
            </div>
          </div>

          {error && <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-[#f0c9c5] bg-[#fff4f2] p-4 text-sm text-[#9b352b]"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</div>}
          {message && <div role="status" className="mb-5 flex items-center gap-2 rounded-xl border border-[#cfe2d0] bg-[#f0f7ef] p-4 text-sm font-medium text-[#214d38]"><CheckCircle2 size={18} />{message}</div>}

          <form onSubmit={handleSave} className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(330px,0.85fr)]">
            <div className="space-y-6">
              <section className="rounded-2xl border border-[#e0e5de] bg-white p-5 shadow-[0_4px_18px_rgba(23,35,27,0.025)] md:p-7">
                <div className="mb-6 flex items-start gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6eee6] text-[#214d38]"><UserRound size={19} /></div><div><h2 className="text-lg font-semibold text-[#17231b]">About information</h2><p className="mt-1 text-sm text-[#7a867c]">The main story visitors will read on your About page.</p></div></div>
                <div className="space-y-5">
                  <div><label className={labelClass} htmlFor="pageTitle">Page title <span className="text-[#bd6e4b]">*</span></label><input id="pageTitle" className={inputClass} value={about.pageTitle} onChange={(e) => updateField("pageTitle", e.target.value)} maxLength={100} required placeholder="About me" /><p className="mt-1.5 text-right text-xs text-[#9aa39a]">{about.pageTitle.length}/100</p></div>
                  <div><label className={labelClass} htmlFor="introduction">Introduction <span className="text-[#bd6e4b]">*</span></label><textarea id="introduction" className={inputClass} rows={3} value={about.introduction} onChange={(e) => updateField("introduction", e.target.value)} maxLength={500} required placeholder="A short, personal introduction…" /><p className="mt-1.5 text-right text-xs text-[#9aa39a]">{about.introduction.length}/500</p></div>
                  <div><label className={labelClass} htmlFor="description">Full story <span className="text-[#bd6e4b]">*</span></label><textarea id="description" className={inputClass} rows={7} value={about.description} onChange={(e) => updateField("description", e.target.value)} maxLength={5000} required placeholder="Write about your background, creative process, and inspirations…" /><p className="mt-1.5 text-right text-xs text-[#9aa39a]">{about.description.length}/5000</p></div>
                </div>
              </section>

              <section className="rounded-2xl border border-[#e0e5de] bg-white p-5 shadow-[0_4px_18px_rgba(23,35,27,0.025)] md:p-7">
                <div className="mb-6 flex items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#17231b]">Skills and specialties</h2><p className="mt-1 text-sm text-[#7a867c]">Add short tags for the areas you work in.</p></div><button type="button" onClick={addSkill} className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#dfe5dc] px-3 py-2 text-xs font-semibold text-[#214d38] hover:bg-[#f5f8f3]"><Plus size={15} /> Add skill</button></div>
                {about.skills.length === 0 ? <div className="rounded-xl border border-dashed border-[#dfe5dc] p-6 text-center text-sm text-[#879287]">No skills added yet. Select “Add skill” to add one.</div> : <div className="space-y-3">{about.skills.map((skill, index) => <div key={`skill-${index}`} className="flex gap-2"><input aria-label={`Skill ${index + 1}`} className={inputClass} value={skill} onChange={(e) => updateSkill(index, e.target.value)} maxLength={60} placeholder={`Skill ${index + 1}`} /><button type="button" aria-label={`Remove skill ${index + 1}`} onClick={() => removeSkill(index)} className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl border border-[#f0d7d3] text-[#b45c50] hover:bg-[#fff4f2]"><Trash2 size={16} /></button></div>)}</div>}
                <p className="mt-3 text-xs text-[#9aa39a]">Maximum 20 skills. Empty skills are removed when you save.</p>
              </section>

              <section className="rounded-2xl border border-[#e0e5de] bg-white p-5 shadow-[0_4px_18px_rgba(23,35,27,0.025)] md:p-7">
                <div className="mb-5"><h2 className="text-lg font-semibold text-[#17231b]">Publishing</h2><p className="mt-1 text-sm text-[#7a867c]">Save changes as a draft or publish them for the public site.</p></div>
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#e0e5de] bg-[#fafbf8] p-4">
                  <span className="flex items-start gap-3"><span className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg ${about.isPublished ? "bg-[#e6eee6] text-[#214d38]" : "bg-[#f8ecdf] text-[#9a642e]"}`}>{about.isPublished ? <Eye size={17} /> : <EyeOff size={17} />}</span><span><span className="block text-sm font-semibold text-[#26372b]">Publish About page</span><span className="mt-1 block text-xs leading-5 text-[#7a867c]">{about.isPublished ? "This content is marked as published." : "Keep it as a draft until you are ready."}</span></span></span>
                  <input type="checkbox" checked={about.isPublished} onChange={(e) => updateField("isPublished", e.target.checked)} className="h-4 w-4 accent-[#214d38]" />
                </label>
              </section>

              <div className="sticky bottom-3 z-20 flex flex-col justify-between gap-3 rounded-2xl border border-[#e0e5de] bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:px-5">
                <p className="text-xs text-[#7a867c]">{dirty ? "You have unsaved changes." : "All changes are saved."}</p>
                <button type="submit" disabled={saving || uploading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#214d38] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173a29] disabled:cursor-not-allowed disabled:opacity-60">{saving ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}{saving ? "Saving…" : about.isPublished ? "Save & publish" : "Save draft"}</button>
              </div>
            </div>

            <aside className="space-y-6 xl:sticky xl:top-24">
              <section className="rounded-2xl border border-[#e0e5de] bg-white p-5 shadow-[0_4px_18px_rgba(23,35,27,0.025)] md:p-6">
                <div className="mb-5"><h2 className="text-lg font-semibold text-[#17231b]">Profile image</h2><p className="mt-1 text-sm text-[#7a867c]">A portrait or image that represents you.</p></div>
                <div className="overflow-hidden rounded-2xl border border-dashed border-[#d7dfd5] bg-[#f7f8f4]">
                  {about.image ? <div className="relative"><img src={about.image} alt="About profile preview" className="h-64 w-full object-cover" /><button type="button" onClick={() => { updateField("image", ""); updateField("imagePublicId", ""); }} className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-[#9b352b] shadow-sm"><Trash2 size={14} /> Remove</button></div> : <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center p-6 text-center hover:bg-[#f0f4ed]"><span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6eee6] text-[#214d38]"><ImagePlus size={22} /></span><span className="text-sm font-semibold text-[#344238]">{uploading ? "Uploading image…" : "Upload a portrait"}</span><span className="mt-2 max-w-[220px] text-xs leading-5 text-[#89948a]">JPG, PNG or WebP · maximum 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={uploading} className="sr-only" /></label>}
                </div>
                {about.image && <label className="mt-4 block"><span className={labelClass}>Image URL</span><input className={inputClass} value={about.image} onChange={(e) => updateField("image", e.target.value)} placeholder="https://…" /></label>}
                {uploading && <p className="mt-3 flex items-center gap-2 text-xs text-[#68766c]"><LoaderCircle size={14} className="animate-spin" /> Uploading to media storage…</p>}
                {!about.image && <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#dfe5dc] px-4 py-3 text-sm font-semibold text-[#214d38] hover:bg-[#f5f8f3]"><ImagePlus size={16} /> Choose image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={uploading} className="sr-only" /></label>}
              </section>

              <section className="overflow-hidden rounded-2xl border border-[#dfe5dc] bg-white shadow-[0_4px_18px_rgba(23,35,27,0.025)]">
                <div className="border-b border-[#e8ece6] px-5 py-4"><p className="text-[10px] font-bold tracking-[1.8px] text-[#89948a]">CONTENT PREVIEW</p><h2 className="mt-1 text-base font-semibold text-[#17231b]">About card</h2></div>
                <div className="p-5">
                  <div className="mb-4 overflow-hidden rounded-xl bg-[#e6eee6]">{about.image ? <img src={about.image} alt="Preview" className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center text-[#7b947f]"><UserRound size={42} strokeWidth={1.2} /></div>}</div>
                  <p className="text-[10px] font-bold tracking-[1.8px] text-[#9a744f]">THE ARTIST</p>
                  <h3 className="mt-2 text-xl font-semibold tracking-[-0.5px] text-[#17231b]">{about.pageTitle || "Your page title"}</h3>
                  <p className="mt-3 text-sm font-semibold leading-6 text-[#344238]">{about.introduction || "Your introduction will appear here."}</p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#718074]">{about.description || "Your story preview will appear here."}</p>
                  {about.skills.filter(Boolean).length > 0 && <div className="mt-4 flex flex-wrap gap-2">{about.skills.filter(Boolean).map((skill, index) => <span key={`${skill}-${index}`} className="rounded-full bg-[#eef3eb] px-3 py-1.5 text-xs font-medium text-[#385943]">{skill}</span>)}</div>}
                </div>
              </section>
            </aside>
          </form>
        </main>
      </div>
    </div>
  );
}
