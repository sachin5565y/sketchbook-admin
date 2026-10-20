
"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";

type MediaItem = {
  _id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  createdAt?: string;
};

const inputClass =
  "w-full rounded-xl border border-[#e8e2d8] bg-white px-4 py-3 text-sm text-[#24382e] outline-none transition placeholder:text-[#9b9b91] focus:border-[#bc7656] focus:ring-4 focus:ring-[#bc7656]/10";

function formatSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaLibraryPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadMedia() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/media", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load media.");
      }

      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to load media."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMedia();
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return items;

    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query)
    );
  }, [items, search]);

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    setUploading(true);
    setNotice("");
    setError("");

    let success = 0;
    const failures: string[] = [];

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          failures.push(`${file.name}: not an image`);
          continue;
        }

        if (file.size > 10 * 1024 * 1024) {
          failures.push(`${file.name}: exceeds 10 MB`);
          continue;
        }

        const form = new FormData();
        form.append("file", file);

        try {
          const response = await fetch("/api/media", {
            method: "POST",
            body: form,
          });

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(result.message || "Upload failed");
          }

          success++;
        } catch (e) {
          failures.push(
            `${file.name}: ${
              e instanceof Error ? e.message : "upload failed"
            }`
          );
        }
      }

      await loadMedia();

      if (success) {
        setNotice(
          `${success} image${success === 1 ? "" : "s"} uploaded successfully.`
        );
      }

      if (failures.length) {
        setError(failures.join(" · "));
      }
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function deleteItem(item: MediaItem) {
    const confirmed = window.confirm(
      `Delete "${item.name}"? This also attempts to remove it from Cloudinary.`
    );

    if (!confirmed) return;

    setNotice("");
    setError("");

    try {
      const response = await fetch(`/api/media/${item._id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Delete failed");
      }

      setItems((current) =>
        current.filter((media) => media._id !== item._id)
      );

      setNotice("Image deleted successfully.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Image URL copied to clipboard.");
      setError("");
    } catch {
      setError("Could not copy the URL. Please copy it manually.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f5ef]">
      {/* Shared admin sidebar */}
      <AdminSidebar />

      {/* Page content starts after the sidebar */}
      <div className="min-h-screen lg:pl-[244px]">
        <AdminHeader />

        <main className="mx-auto min-h-screen max-w-[1800px] space-y-7 p-4 text-[#24382e] sm:p-6 lg:p-8">
          {/* Page header */}
          <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#bc7656]">
                CONTENT MANAGEMENT
              </p>

              <h1 className="mt-2 font-serif text-4xl tracking-tight text-[#24382e]">
                Media Library
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77796f]">
                A home for every image in your Sketchbook. Upload, preview,
                search and manage your visual assets.
              </p>
            </div>

            <label
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#294536] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f382a] ${
                uploading ? "pointer-events-none opacity-60" : ""
              }`}
            >
              <span className="text-lg">+</span>
              {uploading ? "Uploading…" : "Upload images"}

              <input
                className="hidden"
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={uploadFiles}
              />
            </label>
          </header>

          {/* Status messages */}
          {notice && (
            <div
              role="status"
              className="rounded-xl border border-[#c7dccb] bg-[#edf5ed] px-4 py-3 text-sm text-[#294536]"
            >
              {notice}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Summary cards */}
          <section className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Total assets",
                value: items.length,
                detail: "Stored in your library",
              },
              {
                label: "Search results",
                value: filtered.length,
                detail: "Matching your current search",
              },
              {
                label: "Storage provider",
                value: "Cloudinary",
                detail: "Image hosting and delivery",
              },
            ].map((stat) => (
              <article
                key={stat.label}
                className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-5"
              >
                <p className="text-sm text-[#77796f]">{stat.label}</p>

                <p className="mt-3 text-2xl font-semibold tracking-tight text-[#294536]">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-[#96958a]">
                  {stat.detail}
                </p>
              </article>
            ))}
          </section>

          {/* Media toolbar and grid */}
          <section className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-4 sm:p-6">
            <div className="flex flex-col gap-4 border-b border-[#eee9df] pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-serif text-2xl text-[#294536]">
                  All media
                </h2>

                <p className="mt-1 text-sm text-[#77796f]">
                  Images up to 10 MB each · JPG, PNG, WebP and other image
                  formats
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className={inputClass}
                  placeholder="Search filename or type…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <button
                  type="button"
                  onClick={() => void loadMedia()}
                  disabled={loading}
                  className="shrink-0 rounded-xl border border-[#ded8cc] px-4 py-3 text-sm font-semibold text-[#294536] transition hover:bg-[#f5f2ea] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Loading…" : "Refresh"}
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#d9d2c5] border-t-[#294536]" />

                <p className="mt-4 text-sm text-[#77796f]">
                  Loading your media library…
                </p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="my-6 rounded-2xl border border-dashed border-[#d9d2c5] px-6 py-20 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f1eee5] text-2xl text-[#294536]">
                  ▧
                </div>

                <h3 className="mt-4 font-serif text-2xl text-[#294536]">
                  {search ? "No matching images" : "Your library is waiting"}
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#77796f]">
                  {search
                    ? "Try a different filename or image type."
                    : "Upload your first image to start building your visual library."}
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((item) => (
                  <article
                    key={item._id}
                    className="group overflow-hidden rounded-2xl border border-[#e8e2d8] bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#f0eee7]">
                      <img
                        src={item.url}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />

                      <span className="absolute left-3 top-3 rounded-full bg-[#fffefa]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#294536] backdrop-blur">
                        {item.type.split("/")[1] || "IMAGE"}
                      </span>
                    </div>

                    <div className="space-y-3 p-4">
                      <div>
                        <p
                          title={item.name}
                          className="truncate text-sm font-semibold text-[#294536]"
                        >
                          {item.name}
                        </p>

                        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#929186]">
                          <span>{formatSize(item.size || 0)}</span>

                          <span>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString()
                              : ""}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 border-t border-[#f0ece3] pt-3">
                        <button
                          type="button"
                          onClick={() => void copyUrl(item.url)}
                          className="flex-1 rounded-lg border border-[#ded8cc] px-3 py-2 text-xs font-semibold text-[#294536] transition hover:bg-[#f5f2ea]"
                        >
                          Copy URL
                        </button>

                        <button
                          type="button"
                          onClick={() => void deleteItem(item)}
                          className="rounded-lg border border-[#e8cfc5] px-3 py-2 text-xs font-semibold text-[#a65039] transition hover:bg-[#fbefeb]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
