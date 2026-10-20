
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Search,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  LogOut,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import AdminSidebar from "./admin-sidebar";

export default function AdminHeader() {
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setLogoutError("Logout request timed out. Please try again.");
      } else {
        setLogoutError(
          error instanceof Error
            ? error.message
            : "Unable to logout. Please try again."
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoggingOut(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between gap-4 border-b border-[#e0e5de] bg-white/95 px-5 backdrop-blur md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Toggle navigation"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-[#536257] hover:bg-[#f3f5f0] lg:hidden"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <div className="hidden items-center gap-2 text-xs text-[#849087] sm:flex">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <span className="font-semibold text-[#34473a]">
              Overview
            </span>
          </div>

          <span className="text-sm font-bold text-[#214d38] sm:hidden">
            Sketchbook
          </span>
        </div>

        <div className="flex min-w-0 items-center gap-3 md:gap-4">
          <label className="hidden h-10 w-52 items-center gap-2 rounded-xl border border-[#e0e5de] bg-[#f6f7f2] px-3 lg:flex xl:w-64">
            <Search size={16} className="shrink-0 text-[#89948a]" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search anything..."
              aria-label="Search"
              className="min-w-0 flex-1 bg-transparent text-xs text-[#17231b] outline-none placeholder:text-[#9ba49b]"
            />

            <kbd className="rounded border border-[#e0e5de] bg-white px-1.5 py-0.5 text-[10px] text-[#89948a]">
              /
            </kbd>
          </label>

          <Link
            href="/"
            aria-label="Open dashboard"
            className="hidden rounded-xl border border-[#e0e5de] p-2.5 text-[#68766c] transition hover:bg-[#f6f7f2] sm:block"
          >
            <ExternalLink size={17} />
          </Link>

          <button
            type="button"
            aria-label="Notifications"
            className="relative rounded-xl border border-[#e0e5de] p-2.5 text-[#68766c] transition hover:bg-[#f6f7f2]"
          >
            <Bell size={17} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#d69257]" />
          </button>

          <div className="flex shrink-0 items-center gap-2.5 border-l border-[#e0e5de] pl-3 md:pl-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5e7d7] text-xs font-bold text-[#214d38]">
              SY
            </div>

            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-[#17231b]">
                Admin
              </p>
              <p className="mt-0.5 text-[10px] text-[#849087]">
                Administrator
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label="Logout"
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#e0e5de] px-3 py-2.5 text-sm text-[#68766c] transition hover:bg-[#f6f7f2] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loggingOut ? (
              <>
                <LoaderCircle
                  size={17}
                  className="shrink-0 animate-spin"
                />
                <span className="hidden sm:inline">
                  Logging out...
                </span>
              </>
            ) : (
              <>
                <LogOut size={17} className="shrink-0" />
                <span className="hidden sm:inline">Logout</span>
              </>
            )}
          </button>
        </div>
      </header>

      {logoutError && (
        <div
          role="alert"
          className="fixed right-5 top-[90px] z-[60] max-w-sm rounded-xl border border-red-200 bg-white px-4 py-3 text-sm text-red-600 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <p>{logoutError}</p>

            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setLogoutError("")}
              className="shrink-0 text-red-500 hover:text-red-700"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/30"
          />

          <div className="absolute inset-y-0 left-0 w-[280px] overflow-y-auto bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-5 z-10 rounded-lg p-2 text-[#536257] hover:bg-[#f3f5f0]"
            >
              <X size={20} />
            </button>

            <div className="flex h-[78px] items-center gap-3 px-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#214d38] text-lg font-bold text-white">
                S
              </span>

              <span className="text-lg font-bold text-[#17231b]">
                sketchbook
              </span>
            </div>

            <AdminSidebar />

            <nav className="space-y-1 px-4 pb-6">
              {[
                ["Overview", "/"],
                ["Sketches", "/sketches"],
                ["Collections", "/collections"],
                ["Homepage", "/homepage"],
                ["About page", "/about"],
                ["Media library", "/media"],
                ["Site appearance", "/appearance"],
                ["Site settings", "/settings"],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm text-[#536257] hover:bg-[#e6eee6] hover:text-[#214d38]"
                >
                  {label}
                </Link>
              ))}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                {loggingOut ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <LogOut size={18} />
                )}
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
