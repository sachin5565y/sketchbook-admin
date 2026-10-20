
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers2,
  Images,
  PanelsTopLeft,
  UserRound,
  Palette,
  Settings2,
  Search,
  ExternalLink,
  ChevronRight,
  BookOpen,
} from "lucide-react";

const mainLinks = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Sketches", href: "/sketches", icon: Layers2 },
  { label: "Collections", href: "/collections", icon: BookOpen },
  { label: "Homepage", href: "/homepage", icon: PanelsTopLeft },
  { label: "About page", href: "/about", icon: UserRound },
  { label: "Media library", href: "/media", icon: Images },
];

const preferenceLinks = [
  { label: "Site appearance", href: "/appearance", icon: Palette },
  { label: "Site settings", href: "/settings", icon: Settings2 },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  function renderLink(item: (typeof mainLinks)[number]) {
    const Icon = item.icon;
    const active =
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`);

    return (
      <Link
        key={item.href}
        href={item.href}
        className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
          active
            ? "bg-[#e6eee6] text-[#214d38]"
            : "text-[#68766c] hover:bg-[#f4f6f1] hover:text-[#214d38]"
        }`}
      >
        <Icon size={18} strokeWidth={1.8} />
        <span className="flex-1">{item.label}</span>
        {active && (
          <span className="h-1.5 w-1.5 rounded-full bg-[#214d38]" />
        )}
      </Link>
    );
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[244px] flex-col border-r border-[#e0e5de] bg-white lg:flex">
      <Link href="/" className="flex h-[78px] items-center gap-3 px-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#214d38] text-lg font-bold text-white">
          S
        </span>
        <span>
          <span className="block text-[18px] font-bold tracking-[-0.7px] text-[#17231b]">
            sketchbook
          </span>
          <span className="mt-0.5 block text-[9px] font-bold tracking-[2px] text-[#849087]">
            STUDIO CMS
          </span>
        </span>
      </Link>

      <div className="admin-scrollbar flex-1 overflow-y-auto px-4 pb-5 pt-5">
        <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-[#9ba49b]">
          WORKSPACE
        </p>

        <nav className="space-y-1">
          {mainLinks.map(renderLink)}
        </nav>

        <p className="mb-3 mt-9 px-3 text-[10px] font-bold tracking-[1.8px] text-[#9ba49b]">
          PREFERENCES
        </p>

        <nav className="space-y-1">
          {preferenceLinks.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                  active
                    ? "bg-[#e6eee6] text-[#214d38]"
                    : "text-[#68766c] hover:bg-[#f4f6f1] hover:text-[#214d38]"
                }`}
              >
                <Icon size={18} strokeWidth={1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="m-4 rounded-2xl bg-[#173a29] p-4 text-white">
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
          <Search size={17} />
        </div>

        <h3 className="text-sm font-semibold">Your creative space</h3>
        <p className="mt-2 text-xs leading-5 text-[#c4d3c7]">
          Keep your portfolio fresh with new work and thoughtful stories.
        </p>

        <Link
          href="/"
          className="mt-4 flex items-center justify-between rounded-lg bg-white px-3 py-2.5 text-xs font-semibold text-[#214d38]"
        >
          Dashboard
          <ChevronRight size={15} />
        </Link>
      </div>

      <div className="flex items-center justify-between border-t border-[#e0e5de] px-6 py-4 text-[11px] text-[#849087]">
        <span>Sketchbook Studio</span>
        <ExternalLink size={13} />
      </div>
    </aside>
  );
}
