
"use client";

import { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";

type AppearanceSettings = {
  brandName: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  headingFont: string;
  bodyFont: string;
  contentWidth: string;
  cornerStyle: string;
  showAnnouncementBar: boolean;
  showFeaturedSketches: boolean;
  showCollections: boolean;
  showAboutSection: boolean;
  showNewsletter: boolean;
  showHeader: boolean;
  showFooter: boolean;
};

const defaults: AppearanceSettings = {
  brandName: "Sketchbook",
  primaryColor: "#294536",
  accentColor: "#BC7656",
  backgroundColor: "#F7F5EF",
  textColor: "#24382E",
  headingFont: "Cormorant Garamond",
  bodyFont: "DM Sans",
  contentWidth: "Wide",
  cornerStyle: "Rounded",
  showAnnouncementBar: false,
  showFeaturedSketches: true,
  showCollections: true,
  showAboutSection: true,
  showNewsletter: false,
  showHeader: true,
  showFooter: true,
};

const colorFields = [
  { key: "primaryColor", label: "Forest green", description: "Primary brand colour" },
  { key: "accentColor", label: "Clay", description: "Buttons and highlights" },
  { key: "backgroundColor", label: "Warm ivory", description: "Page background" },
  { key: "textColor", label: "Deep olive", description: "Body text colour" },
] as const;

type ColorKey = (typeof colorFields)[number]["key"];

const sections = [
  {
    key: "showAnnouncementBar",
    title: "Announcement bar",
    description: "A small notice at the top of the website.",
  },
  {
    key: "showFeaturedSketches",
    title: "Featured sketches",
    description: "Highlight selected artwork on the homepage.",
  },
  {
    key: "showCollections",
    title: "Collections",
    description: "Display your sketch collections.",
  },
  {
    key: "showAboutSection",
    title: "About section",
    description: "Show the introduction to your sketchbook.",
  },
  {
    key: "showNewsletter",
    title: "Newsletter",
    description: "Display the newsletter signup section.",
  },
] as const;

type SectionKey = (typeof sections)[number]["key"];

const inputClass =
  "mt-2 w-full rounded-xl border border-[#e8e2d8] bg-white px-3.5 py-3 text-sm text-[#24382e] outline-none focus:border-[#bc7656] focus:ring-4 focus:ring-[#bc7656]/10";

function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? "bg-[#294536]" : "bg-[#d8d5cb]"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export default function SiteAppearancePage() {
  const [settings, setSettings] = useState<AppearanceSettings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const response = await fetch("/api/site-settings", {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load settings.");
        }

        if (!cancelled && result.data?.appearance) {
          setSettings({ ...defaults, ...result.data.appearance });
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Unable to load settings."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  function update<K extends keyof AppearanceSettings>(
    key: K,
    value: AppearanceSettings[K]
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  async function saveSettings() {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appearance: settings }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save appearance.");
      }

      setMessage("Appearance settings saved successfully.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to save appearance."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f7f2]">
      {/* Same sidebar and header pattern as the About page */}
      <AdminSidebar />

      <div className="min-h-screen lg:pl-[244px]">
        <AdminHeader />

        <main className="mx-auto max-w-[1800px] space-y-7 p-4 text-[#24382e] sm:p-6 lg:p-8">
          <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#bc7656]">
                WEBSITE CUSTOMISATION
              </p>
              <h1 className="mt-2 font-serif text-4xl tracking-tight">
                Site Appearance
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77796f]">
                Shape your visual identity, typography and homepage layout.
                Keep every detail consistent with your Sketchbook brand.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void saveSettings()}
              disabled={loading || saving}
              className="rounded-xl bg-[#294536] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f382a] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </header>

          {message && (
            <div
              role="status"
              className="rounded-xl border border-[#c7dccb] bg-[#edf5ed] px-4 py-3 text-sm text-[#294536]"
            >
              {message}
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

          {loading ? (
            <div className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-12 text-center text-sm text-[#77796f]">
              Loading appearance settings…
            </div>
          ) : (
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="space-y-6">
                {/* Brand identity */}
                <section className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-5 sm:p-7">
                  <div className="border-b border-[#eee9df] pb-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#bc7656]">
                      01 / BRAND
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">Brand identity</h2>
                    <p className="mt-1 text-sm text-[#77796f]">
                      Your name and signature brand colours.
                    </p>
                  </div>

                  <label className="mt-5 block text-sm font-medium">
                    Website / brand name
                    <input
                      className={inputClass}
                      value={settings.brandName}
                      onChange={(e) => update("brandName", e.target.value)}
                      placeholder="Sketchbook"
                    />
                  </label>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {colorFields.map((field) => (
                      <div
                        key={field.key}
                        className="rounded-xl border border-[#eee9df] p-4"
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            aria-label={field.label}
                            value={settings[field.key]}
                            onChange={(e) =>
                              update(field.key, e.target.value.toUpperCase())
                            }
                            className="h-12 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">
                              {field.label}
                            </p>
                            <p className="mt-1 text-xs text-[#858479]">
                              {field.description}
                            </p>
                          </div>
                        </div>

                        <input
                          className={inputClass}
                          value={settings[field.key]}
                          maxLength={7}
                          aria-label={`${field.label} hex value`}
                          onChange={(e) =>
                            update(field.key, e.target.value.toUpperCase())
                          }
                        />
                      </div>
                    ))}
                  </div>
                </section>

                {/* Typography */}
                <section className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-5 sm:p-7">
                  <div className="border-b border-[#eee9df] pb-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#bc7656]">
                      02 / TYPOGRAPHY
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">Typography</h2>
                    <p className="mt-1 text-sm text-[#77796f]">
                      Choose fonts for headings and supporting content.
                    </p>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <label className="text-sm font-medium">
                      Heading font
                      <select
                        className={inputClass}
                        value={settings.headingFont}
                        onChange={(e) => update("headingFont", e.target.value)}
                      >
                        <option>Cormorant Garamond</option>
                        <option>DM Sans</option>
                        <option>Georgia</option>
                        <option>Inter</option>
                        <option>Playfair Display</option>
                      </select>
                    </label>

                    <label className="text-sm font-medium">
                      Body font
                      <select
                        className={inputClass}
                        value={settings.bodyFont}
                        onChange={(e) => update("bodyFont", e.target.value)}
                      >
                        <option>DM Sans</option>
                        <option>Inter</option>
                        <option>Arial</option>
                        <option>Georgia</option>
                      </select>
                    </label>
                  </div>

                  <div className="mt-5 rounded-xl bg-[#f7f5ef] p-5">
                    <p className="text-xs uppercase tracking-wider text-[#858479]">
                      Type preview
                    </p>
                    <h3
                      className="mt-3 text-3xl text-[#294536]"
                      style={{ fontFamily: settings.headingFont }}
                    >
                      Every sketch tells a story.
                    </h3>
                    <p
                      className="mt-2 text-sm leading-6 text-[#77796f]"
                      style={{ fontFamily: settings.bodyFont }}
                    >
                      Preview your selected heading and body fonts. The public
                      website must read these settings for changes to apply
                      there too.
                    </p>
                  </div>
                </section>

                {/* Layout */}
                <section className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-5 sm:p-7">
                  <div className="border-b border-[#eee9df] pb-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#bc7656]">
                      03 / LAYOUT
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">
                      Layout & shapes
                    </h2>
                    <p className="mt-1 text-sm text-[#77796f]">
                      Adjust content width and corner style.
                    </p>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <label className="text-sm font-medium">
                      Content width
                      <select
                        className={inputClass}
                        value={settings.contentWidth}
                        onChange={(e) => update("contentWidth", e.target.value)}
                      >
                        <option>Compact</option>
                        <option>Standard</option>
                        <option>Wide</option>
                        <option>Full width</option>
                      </select>
                    </label>

                    <label className="text-sm font-medium">
                      Corner style
                      <select
                        className={inputClass}
                        value={settings.cornerStyle}
                        onChange={(e) => update("cornerStyle", e.target.value)}
                      >
                        <option>Sharp</option>
                        <option>Soft</option>
                        <option>Rounded</option>
                        <option>Pill</option>
                      </select>
                    </label>
                  </div>
                </section>

                {/* Homepage sections */}
                <section className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-5 sm:p-7">
                  <div className="border-b border-[#eee9df] pb-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#bc7656]">
                      04 / HOMEPAGE
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">
                      Homepage sections
                    </h2>
                    <p className="mt-1 text-sm text-[#77796f]">
                      Choose which sections should be displayed.
                    </p>
                  </div>

                  <div className="mt-2">
                    {sections.map((section, index) => (
                      <div
                        key={section.key}
                        className={`flex items-center justify-between gap-4 py-4 ${
                          index !== sections.length - 1
                            ? "border-b border-[#eee9df]"
                            : ""
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {section.title}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-[#858479]">
                            {section.description}
                          </p>
                        </div>
                        <Switch
                          checked={settings[section.key]}
                          onChange={(checked) =>
                            update(section.key, checked)
                          }
                        />
                      </div>
                    ))}
                  </div>
                </section>

                {/* Header and footer */}
                <section className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-5 sm:p-7">
                  <div className="border-b border-[#eee9df] pb-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#bc7656]">
                      05 / SITE CHROME
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">
                      Header & footer
                    </h2>
                    <p className="mt-1 text-sm text-[#77796f]">
                      Control shared website areas.
                    </p>
                  </div>

                  <div className="mt-2">
                    {(
                      [
                        {
                          key: "showHeader",
                          title: "Website header",
                          description: "Show the main navigation and brand.",
                        },
                        {
                          key: "showFooter",
                          title: "Website footer",
                          description:
                            "Show footer links and brand information.",
                        },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-4 border-b border-[#eee9df] py-4 last:border-0"
                      >
                        <div>
                          <p className="text-sm font-semibold">{item.title}</p>
                          <p className="mt-1 text-xs text-[#858479]">
                            {item.description}
                          </p>
                        </div>
                        <Switch
                          checked={settings[item.key]}
                          onChange={(checked) => update(item.key, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </section>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void saveSettings()}
                    disabled={saving}
                    className="rounded-xl bg-[#294536] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f382a] disabled:opacity-60"
                  >
                    {saving ? "Saving…" : "Save appearance"}
                  </button>
                </div>
              </div>

              {/* Live preview */}
              <aside className="space-y-5 xl:sticky xl:top-6">
                <section className="overflow-hidden rounded-2xl border border-[#e8e2d8] bg-[#fffefa]">
                  <div className="border-b border-[#eee9df] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#bc7656]">
                      LIVE PREVIEW
                    </p>
                    <h2 className="mt-2 font-serif text-2xl">Your brand</h2>
                    <p className="mt-1 text-sm text-[#77796f]">
                      Preview updates as you edit.
                    </p>
                  </div>

                  <div
                    className="p-5"
                    style={{
                      backgroundColor: settings.backgroundColor,
                      color: settings.textColor,
                    }}
                  >
                    <div
                      className="flex items-center justify-between border-b pb-4"
                      style={{ borderColor: `${settings.primaryColor}30` }}
                    >
                      <span
                        className="font-serif text-xl"
                        style={{ color: settings.primaryColor }}
                      >
                        {settings.brandName || "Sketchbook"}
                      </span>
                      <span className="text-xs">MENU ☰</span>
                    </div>

                    <div className="py-8">
                      <p
                        className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                        style={{ color: settings.accentColor }}
                      >
                        A CREATIVE JOURNAL
                      </p>

                      <h3
                        className="mt-3 text-3xl leading-tight"
                        style={{
                          fontFamily: settings.headingFont,
                          color: settings.primaryColor,
                        }}
                      >
                        Ideas become art.
                      </h3>

                      <p
                        className="mt-3 text-xs leading-5 opacity-75"
                        style={{ fontFamily: settings.bodyFont }}
                      >
                        A place for sketches, collections and creative stories.
                      </p>

                      <button
                        type="button"
                        className="mt-5 rounded-lg px-4 py-2.5 text-xs font-semibold text-white"
                        style={{ backgroundColor: settings.primaryColor }}
                      >
                        Explore sketches
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div
                        className="flex aspect-[4/5] items-end rounded-lg p-3"
                        style={{
                          backgroundColor: `${settings.primaryColor}18`,
                        }}
                      >
                        <span className="text-xs">Study No. 01</span>
                      </div>
                      <div
                        className="flex aspect-[4/5] items-end rounded-lg p-3"
                        style={{
                          backgroundColor: `${settings.accentColor}30`,
                        }}
                      >
                        <span className="text-xs">Study No. 02</span>
                      </div>
                    </div>

                    {settings.showFooter && (
                      <div
                        className="mt-5 border-t pt-4 text-xs"
                        style={{
                          borderColor: `${settings.primaryColor}30`,
                        }}
                      >
                        {settings.brandName || "Sketchbook"} ©
                      </div>
                    )}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e8e2d8] bg-[#fffefa] p-5">
                  <h3 className="font-serif text-xl">Visibility overview</h3>
                  <p className="mt-1 text-xs text-[#77796f]">
                    Enabled homepage sections
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {sections
                      .filter((section) => settings[section.key])
                      .map((section) => (
                        <span
                          key={section.key}
                          className="rounded-full bg-[#edf2eb] px-3 py-1.5 text-xs font-medium text-[#294536]"
                        >
                          {section.title}
                        </span>
                      ))}

                    {!sections.some((section) => settings[section.key]) && (
                      <span className="text-sm text-[#858479]">
                        No homepage sections enabled.
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#eee9df] pt-4 text-sm">
                    <span className="text-[#77796f]">Header</span>
                    <span className="font-medium">
                      {settings.showHeader ? "Visible" : "Hidden"}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-[#77796f]">Footer</span>
                    <span className="font-medium">
                      {settings.showFooter ? "Visible" : "Hidden"}
                    </span>
                  </div>
                </section>
              </aside>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
