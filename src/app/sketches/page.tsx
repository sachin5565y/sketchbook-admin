"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Plus,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ImagePlus,
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
  X,
  Check,
  Layers2,
} from "lucide-react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";

type Sketch = {
  id: string;
  title: string;
  category: string;
  status: "Published" | "Draft";
  date: string;
  artwork: string;
  description: string;
  imageUrl?: string;
  imagePublicId?: string;
};

type ApiSketch = {
  _id: string;
  title: string;
  category: string;
  status: "published" | "draft";
  description?: string;
  imageUrl?: string;
  imagePublicId?: string;
  updatedAt?: string;
  createdAt?: string;
};

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function mapApiSketch(item: ApiSketch, index: number): Sketch {
  const artworkClasses = [
    "artwork-one",
    "artwork-two",
    "artwork-three",
    "artwork-four",
    "artwork-five",
    "artwork-six",
  ];

  return {
    id: item._id,
    title: item.title,
    category: item.category,
    status: item.status === "published" ? "Published" : "Draft",
    date: formatDate(item.updatedAt || item.createdAt),
    artwork: artworkClasses[index % artworkClasses.length],
    description: item.description || "",
    imageUrl: item.imageUrl || "",
    imagePublicId: item.imagePublicId || "",
  };
}

const categories = ["All categories", "Portrait", "Still life", "Studies", "Landscape"];
const statuses = ["All statuses", "Published", "Draft"];

export default function SketchesPage() {
  const [rawSketches, setRawSketches] = useState<ApiSketch[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState("All statuses");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Portrait");
  const [formDescription, setFormDescription] = useState("");
  const [formStatus, setFormStatus] = useState<"Draft" | "Published">("Draft");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formImagePublicId, setFormImagePublicId] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ✅ FIX 1: Strict Mode mein double API call rokne ke liye flag
  const hasFetched = useRef(false);

  const loadSketches = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/sketches", { cache: "no-store" });
      const result = await response.json();

      if (!response.ok || result.success !== true || !Array.isArray(result.data)) {
        throw new Error(result.message || "Unable to load sketches.");
      }

      // Raw API data store karo — mapping baad mein useMemo mein hogi
      setRawSketches(result.data);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to load sketches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // ✅ FIX: Agar pehle se fetch ho chuka hai to dobara mat call karo
    if (!hasFetched.current) {
      void loadSketches();
      hasFetched.current = true;
    }
  }, [loadSketches]);

  // ✅ FIX 2: Mapping ko useMemo mein karo — sirf tab chalega jab rawSketches badlega
  const sketches: Sketch[] = useMemo(() => {
    return rawSketches.map((item, index) => mapApiSketch(item, index));
  }, [rawSketches]);

  const filteredSketches = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sketches.filter((sketch) => {
      const matchesSearch =
        !query ||
        sketch.title.toLowerCase().includes(query) ||
        sketch.category.toLowerCase().includes(query) ||
        sketch.description.toLowerCase().includes(query);

      const matchesCategory =
        category === "All categories" || sketch.category === category;

      const matchesStatus =
        status === "All statuses" || sketch.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [sketches, search, category, status]);

  const publishedCount = sketches.filter(
    (sketch) => sketch.status === "Published",
  ).length;

  const draftCount = sketches.filter(
    (sketch) => sketch.status === "Draft",
  ).length;

  function openCreateForm() {
    setEditingId(null);
    setFormTitle("");
    setFormCategory("Portrait");
    setFormDescription("");
    setFormStatus("Draft");
    setFormImageUrl("");
    setFormImagePublicId("");
    setSelectedImage(null);
    setImagePreview("");
    setShowForm(true);
    setNotice("");
  }

  function openEditForm(sketch: Sketch) {
    setEditingId(sketch.id);
    setFormTitle(sketch.title);
    setFormCategory(sketch.category);
    setFormDescription(sketch.description);
    setFormStatus(sketch.status);
    setFormImageUrl(sketch.imageUrl || "");
    setFormImagePublicId(sketch.imagePublicId || "");
    setSelectedImage(null);
    setImagePreview(sketch.imageUrl || "");
    setShowForm(true);
    setMenuId(null);
    setNotice("");
  }

  async function saveSketch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = formTitle.trim();
    if (!title) {
      setNotice("Please enter a sketch title.");
      return;
    }

    if (uploading) {
      setNotice("Please wait for the image upload to finish.");
      return;
    }

    setSaving(true);
    setNotice("");

    try {
      const payload = {
        title,
        category: formCategory,
        description: formDescription.trim(),
        status: formStatus.toLowerCase(),
        imageUrl: formImageUrl,
        imagePublicId: formImagePublicId,
      };

      const isEditing = editingId !== null;
      const response = await fetch(
        isEditing ? `/api/sketches/${editingId}` : "/api/sketches",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "Unable to save sketch.");
      }

      await loadSketches();
      setShowForm(false);
      setEditingId(null);
      setSelectedImage(null);
      setNotice(isEditing ? "Sketch updated successfully." : "Sketch added successfully.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save sketch.");
    } finally {
      setSaving(false);
    }
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setNotice("Choose a JPG, PNG or WebP image.");
      input.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setNotice("Image must be smaller than 5 MB.");
      input.value = "";
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setNotice("");
    setSelectedImage(file);
    setImagePreview(localPreview);
    setUploading(true);

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);

      const uploadResponse = await fetch("/api/uploads", {
        method: "POST",
        body: uploadData,
      });
      const uploadResult = await uploadResponse.json();

      if (
        !uploadResponse.ok ||
        uploadResult.success !== true ||
        !uploadResult.data?.imageUrl
      ) {
        throw new Error(uploadResult.message || "Unable to upload artwork image.");
      }

      setFormImageUrl(uploadResult.data.imageUrl);
      setFormImagePublicId(uploadResult.data.imagePublicId || "");
      setImagePreview(uploadResult.data.imageUrl);
      setNotice("Image uploaded successfully. Save the sketch to apply your changes.");
    } catch (error) {
      setSelectedImage(null);
      setImagePreview(formImageUrl || "");
      setNotice(error instanceof Error ? error.message : "Unable to upload artwork image.");
      input.value = "";
    } finally {
      setUploading(false);
    }
  }

  function removeSelectedImage() {
    setSelectedImage(null);
    setImagePreview("");
    setFormImageUrl("");
    setFormImagePublicId("");
  }

  async function deleteSketch(id: string) {
    const confirmed = window.confirm("Are you sure you want to permanently delete this sketch?");
    if (!confirmed) return;

    setNotice("");
    try {
      const response = await fetch(`/api/sketches/${id}`, { method: "DELETE" });
      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "Unable to delete sketch.");
      }

      // Optimistic update — turant UI se hata do
      setRawSketches((current) => current.filter((item) => item._id !== id));
      setMenuId(null);
      setNotice("Sketch deleted successfully.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to delete sketch.");
    }
  }

  async function toggleStatus(id: string) {
    const sketch = sketches.find((item) => item.id === id);
    if (!sketch) return;

    const nextStatus = sketch.status === "Published" ? "draft" : "published";
    setNotice("");

    try {
      const response = await fetch(`/api/sketches/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "Unable to update sketch status.");
      }

      // ✅ Optimistic update — raw data ko hi update karo (mapping useMemo karega)
      setRawSketches((current) =>
        current.map((item) =>
          item._id === id
            ? {
                ...item,
                status: nextStatus as "published" | "draft",
                updatedAt: result.data?.updatedAt ?? item.updatedAt,
              }
            : item,
        ),
      );
      setMenuId(null);
      setNotice(`Sketch moved to ${nextStatus}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to update sketch status.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f7f2]">
      <AdminSidebar />

      <div className="min-h-screen lg:pl-[244px]">
        <AdminHeader />

        <main className="mx-auto max-w-[1600px] px-5 py-7 md:px-8 md:py-9">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#89948a]">
                CONTENT MANAGEMENT
              </p>
              <h1 className="text-2xl font-bold tracking-[-1px] text-[#17231b] md:text-[30px]">
                Sketch library
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#748076]">
                Manage your artwork, organize your sketches, and choose what
                appears on your portfolio.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl bg-[#214d38] px-4 text-xs font-semibold text-white transition hover:bg-[#173a29]"
            >
              <Plus size={16} />
              Add sketch
            </button>
          </div>

          {notice && (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#d6e5d6] bg-[#edf4eb] px-4 py-3 text-xs text-[#214d38]">
              <span>{notice}</span>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setNotice("")}
                className="rounded p-1 hover:bg-[#dce9da]"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#e0e5de] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#748076]">Total sketches</span>
                <Layers2 size={18} className="text-[#214d38]" />
              </div>
              <p className="mt-3 text-2xl font-bold text-[#17231b]">
                {sketches.length}
              </p>
              <p className="mt-1 text-[11px] text-[#89948a]">
                In your library
              </p>
            </div>

            <div className="rounded-2xl border border-[#e0e5de] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#748076]">Published</span>
                <Eye size={18} className="text-[#214d38]" />
              </div>
              <p className="mt-3 text-2xl font-bold text-[#17231b]">
                {publishedCount}
              </p>
              <p className="mt-1 text-[11px] text-[#89948a]">
                Marked as published
              </p>
            </div>

            <div className="rounded-2xl border border-[#e0e5de] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#748076]">Drafts</span>
                <Pencil size={18} className="text-[#a76c36]" />
              </div>
              <p className="mt-3 text-2xl font-bold text-[#17231b]">
                {draftCount}
              </p>
              <p className="mt-1 text-[11px] text-[#89948a]">
                Not marked as published
              </p>
            </div>
          </div>

          <section className="mt-7 rounded-2xl border border-[#e0e5de] bg-white p-4 md:p-6">
            <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
              <div>
                <h2 className="text-base font-bold text-[#17231b]">
                  All artwork
                </h2>
                <p className="mt-1 text-xs text-[#89948a]">
                  Showing {filteredSketches.length} of {sketches.length} sketches
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <label className="flex h-10 min-w-0 items-center gap-2 rounded-xl border border-[#e0e5de] bg-white px-3 sm:w-[220px]">
                  <Search size={16} className="shrink-0 text-[#89948a]" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search sketches..."
                    aria-label="Search sketches"
                    className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#9ba49b]"
                  />
                  {search && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearch("")}
                      className="text-[#89948a] hover:text-[#214d38]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </label>

                <label className="flex h-10 items-center gap-2 rounded-xl border border-[#e0e5de] px-3">
                  <SlidersHorizontal size={14} className="text-[#89948a]" />
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    aria-label="Filter by category"
                    className="max-w-[145px] bg-transparent text-xs text-[#536257] outline-none"
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  aria-label="Filter by status"
                  className="h-10 rounded-xl border border-[#e0e5de] bg-white px-3 text-xs text-[#536257] outline-none"
                >
                  {statuses.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <div className="flex h-10 items-center rounded-xl border border-[#e0e5de] p-1">
                  <button
                    type="button"
                    aria-label="Grid view"
                    title="Grid view"
                    onClick={() => setView("grid")}
                    className={`flex h-8 w-9 items-center justify-center rounded-lg ${
                      view === "grid"
                        ? "bg-[#e6eee6] text-[#214d38]"
                        : "text-[#89948a] hover:bg-[#f6f7f2]"
                    }`}
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="List view"
                    title="List view"
                    onClick={() => setView("list")}
                    className={`flex h-8 w-9 items-center justify-center rounded-lg ${
                      view === "list"
                        ? "bg-[#e6eee6] text-[#214d38]"
                        : "text-[#89948a] hover:bg-[#f6f7f2]"
                    }`}
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-[300px] items-center justify-center text-sm text-[#748076]">
                Loading sketches...
              </div>
            ) : filteredSketches.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6eee6] text-[#214d38]">
                  <ImagePlus size={24} />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[#17231b]">
                  No sketches found
                </h3>
                <p className="mt-2 max-w-sm text-xs leading-5 text-[#89948a]">
                  Try changing your search or filters, or add a new sketch to
                  your library.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("All categories");
                    setStatus("All statuses");
                  }}
                  className="mt-4 text-xs font-semibold text-[#214d38] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : view === "grid" ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filteredSketches.map((sketch) => (
                  <article
                    key={sketch.id}
                    className="group min-w-0 overflow-hidden rounded-2xl border border-[#e0e5de] bg-white transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(28,52,35,0.06)]"
                  >
                    <div
                      className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden ${sketch.artwork}`}
                    >
                      {/* ✅ FIX 3: lazy loading image */}
                      {sketch.imageUrl ? (
                        <img
                          src={sketch.imageUrl}
                          alt={sketch.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/50 bg-white/25 text-3xl font-semibold text-[#455446]/70 backdrop-blur-sm">
                          {sketch.title.slice(0, 1).toUpperCase()}
                        </div>
                      )}

                      <span
                        className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          sketch.status === "Published"
                            ? "bg-white/90 text-[#214d38]"
                            : "bg-[#fff4e7]/95 text-[#a76c36]"
                        }`}
                      >
                        {sketch.status}
                      </span>

                      <div className="absolute right-3 top-3">
                        <button
                          type="button"
                          aria-label={`Actions for ${sketch.title}`}
                          onClick={() =>
                            setMenuId(menuId === sketch.id ? null : sketch.id)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#536257] shadow-sm hover:bg-white"
                        >
                          <MoreHorizontal size={17} />
                        </button>

                        {menuId === sketch.id && (
                          <div className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-[#e0e5de] bg-white p-1.5 shadow-xl">
                            <button
                              type="button"
                              onClick={() => openEditForm(sketch)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-[#536257] hover:bg-[#f6f7f2]"
                            >
                              <Pencil size={14} /> Edit details
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleStatus(sketch.id)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-[#536257] hover:bg-[#f6f7f2]"
                            >
                              <Eye size={14} />
                              {sketch.status === "Published"
                                ? "Move to draft"
                                : "Mark published"}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSketch(sketch.id)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={14} /> Remove sketch
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-[#26362a]">
                            {sketch.title}
                          </h3>
                          <p className="mt-1 text-[11px] text-[#89948a]">
                            {sketch.category}
                          </p>
                        </div>
                        <span className="shrink-0 text-[10px] text-[#89948a]">
                          {sketch.date}
                        </span>
                      </div>

                      <p className="mt-3 line-clamp-2 min-h-8 text-xs leading-4 text-[#748076]">
                        {sketch.description || "No description added yet."}
                      </p>

                      <button
                        type="button"
                        onClick={() => openEditForm(sketch)}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#e0e5de] py-2.5 text-xs font-semibold text-[#214d38] transition hover:bg-[#f6f7f2]"
                      >
                        <Pencil size={13} />
                        Edit sketch
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="admin-scrollbar mt-6 overflow-x-auto">
                <table className="w-full min-w-[650px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#f6f7f2] text-[10px] font-bold tracking-wide text-[#89948a]">
                      <th className="rounded-l-lg px-3 py-3">ARTWORK</th>
                      <th className="px-3 py-3">CATEGORY</th>
                      <th className="px-3 py-3">STATUS</th>
                      <th className="px-3 py-3">UPDATED</th>
                      <th className="rounded-r-lg px-3 py-3 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSketches.map((sketch) => (
                      <tr
                        key={sketch.id}
                        className="border-b border-[#edf0eb] last:border-0"
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            {/* ✅ FIX 4: list view mein bhi image dikhao */}
                            <div
                              className={`flex h-11 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg ${sketch.artwork} text-sm font-bold text-[#455446]`}
                            >
                              {sketch.imageUrl ? (
                                <img
                                  src={sketch.imageUrl}
                                  alt={sketch.title}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                sketch.title.slice(0, 1).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#26362a]">
                                {sketch.title}
                              </p>
                              <p className="mt-1 max-w-[250px] truncate text-[11px] text-[#89948a]">
                                {sketch.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-[#748076]">
                          {sketch.category}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              sketch.status === "Published"
                                ? "bg-[#e6eee6] text-[#214d38]"
                                : "bg-[#f8ecdf] text-[#a76c36]"
                            }`}
                          >
                            {sketch.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-xs text-[#89948a]">
                          {sketch.date}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              title="Edit sketch"
                              aria-label={`Edit ${sketch.title}`}
                              onClick={() => openEditForm(sketch)}
                              className="rounded-lg p-2 text-[#536257] hover:bg-[#e6eee6] hover:text-[#214d38]"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              title="Remove sketch"
                              aria-label={`Remove ${sketch.title}`}
                              onClick={() => deleteSketch(sketch.id)}
                              className="rounded-lg p-2 text-[#89948a] hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="pb-4 pt-8 text-center text-[11px] text-[#89948a]">
            Sketchbook Studio · Sketch library
          </footer>
        </main>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#17231b]/40 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowForm(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="sketch-form-title"
            className="my-auto w-full max-w-lg rounded-2xl border border-[#e0e5de] bg-white p-5 shadow-2xl md:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-[1.7px] text-[#89948a]">
                  SKETCH DETAILS
                </p>
                <h2
                  id="sketch-form-title"
                  className="mt-2 text-xl font-bold text-[#17231b]"
                >
                  {editingId !== null ? "Edit sketch" : "Add a sketch"}
                </h2>
                <p className="mt-1 text-xs leading-5 text-[#89948a]">
                  Enter the basic details for your artwork.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-[#748076] hover:bg-[#f6f7f2]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveSketch} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="sketch-title"
                  className="mb-2 block text-xs font-semibold text-[#34473a]"
                >
                  Sketch title <span className="text-red-500">*</span>
                </label>
                <input
                  id="sketch-title"
                  autoFocus
                  required
                  maxLength={100}
                  value={formTitle}
                  onChange={(event) => setFormTitle(event.target.value)}
                  placeholder="e.g. Quiet afternoon"
                  className="h-11 w-full rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm outline-none transition placeholder:text-[#a2aaa2] focus:border-[#214d38] focus:ring-2 focus:ring-[#214d38]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="sketch-category"
                  className="mb-2 block text-xs font-semibold text-[#34473a]"
                >
                  Category
                </label>
                <select
                  id="sketch-category"
                  value={formCategory}
                  onChange={(event) => setFormCategory(event.target.value)}
                  className="h-11 w-full rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm outline-none focus:border-[#214d38]"
                >
                  {categories
                    .filter((item) => item !== "All categories")
                    .map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sketch-description"
                  className="mb-2 block text-xs font-semibold text-[#34473a]"
                >
                  Description
                </label>
                <textarea
                  id="sketch-description"
                  rows={3}
                  maxLength={500}
                  value={formDescription}
                  onChange={(event) =>
                    setFormDescription(event.target.value)
                  }
                  placeholder="Tell the story behind this artwork..."
                  className="w-full resize-y rounded-xl border border-[#dfe5dc] bg-white px-3 py-3 text-sm outline-none placeholder:text-[#a2aaa2] focus:border-[#214d38] focus:ring-2 focus:ring-[#214d38]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="sketch-status"
                  className="mb-2 block text-xs font-semibold text-[#34473a]"
                >
                  Publishing status
                </label>
                <select
                  id="sketch-status"
                  value={formStatus}
                  onChange={(event) =>
                    setFormStatus(event.target.value as "Draft" | "Published")
                  }
                  className="h-11 w-full rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm outline-none focus:border-[#214d38]"
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                </select>
              </div>

              <div className="rounded-xl border border-dashed border-[#dfe5dc] bg-[#f8f9f5] p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6eee6] text-[#214d38]">
                    <ImagePlus size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#34473a]">
                      Artwork image
                    </p>
                    <p className="mt-1 text-[11px] leading-4 text-[#89948a]">
                      JPG, PNG or WebP · Maximum 5 MB
                    </p>
                  </div>
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={removeSelectedImage}
                      className="rounded-lg p-1.5 text-[#89948a] hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove artwork image"
                      title="Remove image"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                {imagePreview ? (
                  <div className="mt-4 overflow-hidden rounded-xl border border-[#e0e5de] bg-white">
                    <img
                      src={imagePreview}
                      alt="Artwork preview"
                      className="max-h-64 w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="mt-4 flex h-28 flex-col items-center justify-center rounded-xl bg-white text-[#89948a]">
                    <ImagePlus size={22} />
                    <span className="mt-2 text-[11px]">No image selected</span>
                  </div>
                )}

                <label className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#dfe5dc] bg-white px-3 text-xs font-semibold text-[#214d38] transition hover:bg-[#e6eee6]">
                  <ImagePlus size={15} />
                  {selectedImage ? "Choose another image" : imagePreview ? "Replace image" : "Choose image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>

                {uploading && (
                  <p className="mt-2 text-[11px] text-[#214d38]">
                    Uploading artwork image...
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#edf0eb] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="h-11 rounded-xl border border-[#dfe5dc] px-5 text-xs font-semibold text-[#536257] transition hover:bg-[#f6f7f2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#214d38] px-5 text-xs font-semibold text-white transition hover:bg-[#173a29] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Check size={15} />
                  {uploading ? "Uploading image..." : saving ? "Saving..." : editingId !== null ? "Save changes" : "Add sketch"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}