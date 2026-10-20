
"use client";

import {
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";

type NavItem = {
  label: string;
  href: string;
  visible: boolean;
};

type Settings = {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  navigation: NavItem[];
  footer: {
    description: string;
    copyright: string;
  };
  contact: {
    email: string;
    phone: string;
    location: string;
  };
  socialLinks: {
    instagram: string;
    pinterest: string;
    youtube: string;
    behance: string;
  };
  seo: {
    title: string;
    description: string;
    ogImage: string;
  };
};

const defaults: Settings = {
  siteName: "Sketchbook",
  tagline: "A collection of thoughts in lines",
  logoUrl: "",
  faviconUrl: "",
  navigation: [
    { label: "Home", href: "/", visible: true },
    { label: "Sketches", href: "/sketches", visible: true },
    { label: "Collections", href: "/collections", visible: true },
    { label: "About", href: "/about", visible: true },
  ],
  footer: {
    description:
      "A personal archive of sketches, ideas, and everyday observations.",
    copyright: "© {year} Sketchbook. All rights reserved.",
  },
  contact: {
    email: "",
    phone: "",
    location: "",
  },
  socialLinks: {
    instagram: "",
    pinterest: "",
    youtube: "",
    behance: "",
  },
  seo: {
    title: "Sketchbook — Art, sketches and ideas",
    description: "Explore sketches, collections, and creative work.",
    ogImage: "",
  },
};

const inputClass =
  "mt-2 w-full rounded-md border border-[#dee0d4] bg-[#fffffb] px-3 py-2.5 text-sm text-[#212921] outline-none transition placeholder:text-[#a0a59a] focus:border-[#597d63] focus:ring-2 focus:ring-[#214d38]/10";

const labelClass =
  "block text-[11px] font-bold tracking-wide text-[#6e756b]";

function Field({
  title,
  value,
  onChange,
  placeholder = "",
  type = "text",
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className={labelClass}>
      {title}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

function TextAreaField({
  title,
  value,
  onChange,
  placeholder = "",
  rows = 3,
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className={labelClass}>
      {title}
      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} resize-y`}
      />
    </label>
  );
}

function Panel({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-[#dee0d4] bg-[#fffffb] p-5 sm:p-6 ${className}`}
    >
      <h2 className="text-[15px] font-bold text-[#212921]">{title}</h2>

      {description ? (
        <p className="mt-1 text-xs leading-5 text-[#6e756b]">
          {description}
        </p>
      ) : null}

      <div className="mt-5">{children}</div>
    </section>
  );
}

function StatusMessage({
  type,
  children,
}: {
  type: "success" | "error";
  children: ReactNode;
}) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm ${
        type === "success"
          ? "border-[#c8dcc9] bg-[#edf5eb] text-[#214d38]"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {children}
    </div>
  );
}

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/site-settings", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Could not load site settings."
        );
      }

      const data = result.data || {};

      setSettings({
        ...defaults,
        ...data,
        footer: {
          ...defaults.footer,
          ...(data.footer || {}),
        },
        contact: {
          ...defaults.contact,
          ...(data.contact || {}),
        },
        socialLinks: {
          ...defaults.socialLinks,
          ...(data.socialLinks || {}),
        },
        seo: {
          ...defaults.seo,
          ...(data.seo || {}),
        },
        navigation: Array.isArray(data.navigation)
          ? data.navigation.map((item: Partial<NavItem>) => ({
              label: item.label ?? "",
              href: item.href ?? "/",
              visible: item.visible ?? true,
            }))
          : defaults.navigation,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load site settings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  function update<K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
    setNotice("");
  }

  function updateNested(
    group: "footer" | "contact" | "socialLinks" | "seo",
    key: string,
    value: string
  ) {
    setSettings((current) => ({
      ...current,
      [group]: {
        ...current[group],
        [key]: value,
      },
    }));
    setNotice("");
  }

  function updateNavigation(index: number, patch: Partial<NavItem>) {
    setSettings((current) => ({
      ...current,
      navigation: current.navigation.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item
      ),
    }));
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setNotice("");
    setError("");

    try {
      const response = await fetch("/api/site-settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Could not save site settings."
        );
      }

      setNotice("Site settings saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save site settings."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f6f0] text-[#212921]">
      {/* Shared admin sidebar: rendered during loading and errors too. */}
      <AdminSidebar />

      {/* Keep the content offset aligned with the desktop sidebar width. */}
      <div className="min-h-screen min-w-0 lg:pl-[244px]">
        <AdminHeader />

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-[34px] lg:py-8">
          <form onSubmit={save} className="space-y-6">
            {/* Page heading */}
            <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-start">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#597d63]">
                  Website CMS / Configuration
                </p>

                <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#212921] sm:text-[32px]">
                  Site Settings
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6e756b]">
                  Manage your site identity, navigation, contact details,
                  footer content, and search metadata.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void loadSettings()}
                  disabled={loading || saving}
                  className="rounded-md border border-[#dee0d4] bg-[#fffffb] px-4 py-2.5 text-sm font-semibold text-[#214d38] transition hover:bg-[#edf0e6] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reset
                </button>

                <button
                  type="submit"
                  disabled={saving || loading}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#214d38] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#193d2b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Saving…
                    </>
                  ) : (
                    "Save settings"
                  )}
                </button>
              </div>
            </header>

            {notice ? (
              <StatusMessage type="success">{notice}</StatusMessage>
            ) : null}

            {error ? (
              <StatusMessage type="error">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => void loadSettings()}
                    className="font-semibold underline underline-offset-2"
                  >
                    Retry
                  </button>
                </div>
              </StatusMessage>
            ) : null}

            {loading ? (
              <div
                role="status"
                className="rounded-xl border border-[#dee0d4] bg-[#fffffb] p-8"
              >
                <div className="flex items-center gap-3 text-sm text-[#6e756b]">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#d8dfd2] border-t-[#214d38]" />
                  Loading site settings…
                </div>

                <div className="mt-6 grid gap-4 xl:grid-cols-2">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="h-36 animate-pulse rounded-lg bg-[#eef0e7]"
                    />
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* General information and brand assets */}
                <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
                  <Panel
                    title="General information"
                    description="The main identity details used throughout your website."
                  >
                    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                      <Field
                        title="Website name"
                        value={settings.siteName}
                        onChange={(value) => update("siteName", value)}
                        placeholder="Sketchbook"
                      />

                      <Field
                        title="Tagline"
                        value={settings.tagline}
                        onChange={(value) => update("tagline", value)}
                        placeholder="A visual journal of creative work"
                      />
                    </div>
                  </Panel>

                  <Panel
                    title="Brand assets"
                    description="Manage the image URLs used for your site branding."
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex h-[90px] w-full max-w-[145px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#dee0d4] bg-[#f6f6f0] p-3">
                        {settings.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={settings.logoUrl}
                            alt="Website logo preview"
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <span className="break-words text-center text-lg font-bold text-[#214d38]">
                            {settings.siteName || "Sketchbook"}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <Field
                          title="Logo image URL"
                          value={settings.logoUrl}
                          onChange={(value) => update("logoUrl", value)}
                          placeholder="https://your-domain.com/logo.png"
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <Field
                        title="Favicon URL"
                        value={settings.faviconUrl}
                        onChange={(value) => update("faviconUrl", value)}
                        placeholder="https://your-domain.com/favicon.ico"
                      />
                    </div>
                  </Panel>
                </div>

                {/* Navigation and contact */}
                <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
                  <Panel
                    title="Navigation links"
                    description="Control the links shown in your public website navigation."
                  >
                    <div className="mb-3 hidden grid-cols-[24px_minmax(100px,0.8fr)_minmax(100px,1.2fr)_90px_36px] gap-2 px-2 sm:grid">
                      <span />
                      <span className={labelClass}>Label</span>
                      <span className={labelClass}>Path / URL</span>
                      <span className={labelClass}>Visibility</span>
                      <span />
                    </div>

                    <div className="space-y-3">
                      {settings.navigation.map((item, index) => (
                        <div
                          key={`${index}-${item.href}`}
                          className="grid items-center gap-3 rounded-lg border border-[#e6e7dd] bg-[#fffffb] p-3 sm:grid-cols-[24px_minmax(100px,0.8fr)_minmax(100px,1.2fr)_90px_36px]"
                        >
                          <span
                            aria-hidden="true"
                            className="hidden text-lg text-[#8a9184] sm:block"
                          >
                            ⠿
                          </span>

                          <Field
                            title="Label"
                            value={item.label}
                            onChange={(value) =>
                              updateNavigation(index, { label: value })
                            }
                            placeholder="Link label"
                          />

                          <Field
                            title="Path / URL"
                            value={item.href}
                            onChange={(value) =>
                              updateNavigation(index, { href: value })
                            }
                            placeholder="/about"
                          />

                          <label className="flex items-center gap-2 self-center pt-2 text-xs font-semibold text-[#214d38]">
                            <input
                              type="checkbox"
                              checked={item.visible}
                              onChange={(event) =>
                                updateNavigation(index, {
                                  visible: event.target.checked,
                                })
                              }
                              className="h-4 w-4 accent-[#214d38]"
                            />
                            {item.visible ? "Visible" : "Hidden"}
                          </label>

                          <button
                            type="button"
                            aria-label={`Remove ${item.label || "navigation"} link`}
                            onClick={() =>
                              update(
                                "navigation",
                                settings.navigation.filter(
                                  (_, itemIndex) => itemIndex !== index
                                )
                              )
                            }
                            className="rounded-md px-2 py-2 text-lg text-[#a33f38] transition hover:bg-red-50"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        update("navigation", [
                          ...settings.navigation,
                          {
                            label: "New link",
                            href: "/",
                            visible: true,
                          },
                        ])
                      }
                      className="mt-4 rounded-md border border-[#dee0d4] bg-[#fffffb] px-4 py-2.5 text-xs font-bold text-[#214d38] transition hover:bg-[#edf0e6]"
                    >
                      + Add navigation link
                    </button>
                  </Panel>

                  <Panel
                    title="Contact & social links"
                    description="Add the public contact details and social profiles for your website."
                  >
                    <div className="space-y-4">
                      <Field
                        title="Contact email"
                        value={settings.contact.email}
                        type="email"
                        onChange={(value) =>
                          updateNested("contact", "email", value)
                        }
                        placeholder="hello@example.com"
                      />

                      <Field
                        title="Phone number"
                        value={settings.contact.phone}
                        onChange={(value) =>
                          updateNested("contact", "phone", value)
                        }
                        placeholder="+91 00000 00000"
                      />

                      <Field
                        title="Location"
                        value={settings.contact.location}
                        onChange={(value) =>
                          updateNested("contact", "location", value)
                        }
                        placeholder="City, Country"
                      />

                      <div className="border-t border-[#e6e7dd] pt-4">
                        <p className="mb-4 text-xs font-bold text-[#214d38]">
                          Social profiles
                        </p>

                        <div className="space-y-4">
                          <Field
                            title="Instagram URL"
                            value={settings.socialLinks.instagram}
                            onChange={(value) =>
                              updateNested("socialLinks", "instagram", value)
                            }
                            placeholder="https://instagram.com/..."
                          />

                          <Field
                            title="Pinterest URL"
                            value={settings.socialLinks.pinterest}
                            onChange={(value) =>
                              updateNested("socialLinks", "pinterest", value)
                            }
                            placeholder="https://pinterest.com/..."
                          />

                          <Field
                            title="YouTube URL"
                            value={settings.socialLinks.youtube}
                            onChange={(value) =>
                              updateNested("socialLinks", "youtube", value)
                            }
                            placeholder="https://youtube.com/..."
                          />

                          <Field
                            title="Behance URL"
                            value={settings.socialLinks.behance}
                            onChange={(value) =>
                              updateNested("socialLinks", "behance", value)
                            }
                            placeholder="https://behance.net/..."
                          />
                        </div>
                      </div>
                    </div>
                  </Panel>
                </div>

                {/* SEO and footer */}
                <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
                  <Panel
                    title="SEO defaults"
                    description="Default metadata for search and social-sharing previews."
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        title="Default page title"
                        value={settings.seo.title}
                        onChange={(value) =>
                          updateNested("seo", "title", value)
                        }
                        placeholder="Sketchbook — Art, sketches and ideas"
                      />

                      <TextAreaField
                        title="Meta description"
                        value={settings.seo.description}
                        onChange={(value) =>
                          updateNested("seo", "description", value)
                        }
                        placeholder="Describe your website..."
                        rows={3}
                      />
                    </div>

                    <div className="mt-4">
                      <Field
                        title="Social sharing image URL"
                        value={settings.seo.ogImage}
                        onChange={(value) =>
                          updateNested("seo", "ogImage", value)
                        }
                        placeholder="https://your-domain.com/og-image.jpg"
                      />
                    </div>

                    <p className="mt-4 text-xs leading-5 text-[#6e756b]">
                      Note: these defaults affect public search previews only
                      when your website's metadata implementation reads these
                      settings.
                    </p>
                  </Panel>

                  <Panel
                    title="Footer settings"
                    description="Customize the text shown in your website footer."
                  >
                    <div className="space-y-4">
                      <TextAreaField
                        title="Footer description"
                        value={settings.footer.description}
                        onChange={(value) =>
                          updateNested("footer", "description", value)
                        }
                        placeholder="Write a short description..."
                        rows={4}
                      />

                      <Field
                        title="Copyright text"
                        value={settings.footer.copyright}
                        onChange={(value) =>
                          updateNested("footer", "copyright", value)
                        }
                        placeholder="© {year} Sketchbook. All rights reserved."
                      />
                    </div>
                  </Panel>
                </div>

                {/* Live preview */}
                <Panel
                  title="Website preview"
                  description="A lightweight preview of the current brand settings."
                >
                  <div className="overflow-hidden rounded-lg border border-[#dee0d4] bg-[#f6f6f0]">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dee0d4] bg-[#fffffb] px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        {settings.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={settings.logoUrl}
                            alt=""
                            className="h-8 max-w-24 object-contain"
                          />
                        ) : null}

                        <span className="truncate text-lg font-bold text-[#214d38]">
                          {settings.siteName || "Sketchbook"}
                        </span>
                      </div>

                      <nav className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#6e756b]">
                        {settings.navigation
                          .filter((item) => item.visible && item.label.trim())
                          .map((item, index) => (
                            <span key={`${item.href}-${index}`}>
                              {item.label}
                            </span>
                          ))}
                      </nav>
                    </div>

                    <div className="px-5 py-8 sm:px-8 sm:py-10">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#597d63]">
                        Creative portfolio
                      </p>

                      <h3 className="mt-3 text-2xl font-bold text-[#214d38] sm:text-3xl">
                        {settings.tagline || settings.siteName}
                      </h3>

                      <p className="mt-3 max-w-xl text-sm leading-6 text-[#6e756b]">
                        {settings.footer.description}
                      </p>

                      <div className="mt-6 inline-flex rounded-md bg-[#214d38] px-4 py-2.5 text-xs font-bold text-white">
                        Explore the collection
                      </div>
                    </div>

                    <div className="border-t border-[#dee0d4] px-5 py-3 text-xs text-[#6e756b]">
                      {settings.footer.copyright.replace(
                        "{year}",
                        String(new Date().getFullYear())
                      )}
                    </div>
                  </div>
                </Panel>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dee0d4] py-4">
                  <p className="text-xs text-[#6e756b]">
                    Remember to save your changes before leaving this page.
                  </p>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-md bg-[#214d38] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#193d2b] disabled:opacity-60"
                  >
                    {saving ? "Saving…" : "Save settings"}
                  </button>
                </div>
              </>
            )}
          </form>
        </main>
      </div>
    </div>
  );
}
