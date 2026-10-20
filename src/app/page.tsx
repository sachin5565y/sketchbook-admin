
"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  ImagePlus,
  Layers2,
  Palette,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import AdminHeader from "@/components/admin/admin-header";
import StatCard from "@/components/admin/stat-card";

const recentSketches = [
  {
    title: "Quiet afternoon",
    category: "Portrait",
    status: "Published",
    date: "Oct 17",
    artwork: "artwork-one",
    initials: "QA",
  },
  {
    title: "The little things",
    category: "Still life",
    status: "Published",
    date: "Oct 16",
    artwork: "artwork-two",
    initials: "TL",
  },
  {
    title: "Study no. 08",
    category: "Studies",
    status: "Draft",
    date: "Oct 15",
    artwork: "artwork-three",
    initials: "08",
  },
  {
    title: "Faces in light",
    category: "Portrait",
    status: "Published",
    date: "Oct 12",
    artwork: "artwork-four",
    initials: "FL",
  },
];

const quickActions = [
  {
    title: "Create a sketch",
    description: "Add a new artwork to your portfolio",
    href: "/sketches/new",
    icon: ImagePlus,
    color: "bg-[#e6eee6] text-[#214d38]",
  },
  {
    title: "New collection",
    description: "Organize artwork into a collection",
    href: "/collections/new",
    icon: BookOpen,
    color: "bg-[#f8ecdf] text-[#a76c36]",
  },
  {
    title: "Edit homepage",
    description: "Refresh your site's first impression",
    href: "/homepage",
    icon: Palette,
    color: "bg-[#e8edf5] text-[#526e96]",
  },
];

export default function DashboardPage() {
  const publishedCount = 96;
  const draftCount = 32;
  const totalCount = publishedCount + draftCount;
  const publishedPercentage = Math.round(
    (publishedCount / totalCount) * 100,
  );

  return (
    <div className="min-h-screen bg-[#f6f7f2]">
      <AdminSidebar />

      <div className="min-h-screen lg:pl-[244px]">
        <AdminHeader />

        <main className="mx-auto max-w-[1600px] px-5 py-7 md:px-8 md:py-9">
          <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#89948a]">
                YOUR CREATIVE WORKSPACE
              </p>
              <h1 className="text-2xl font-bold tracking-[-1px] text-[#17231b] md:text-[30px]">
                Good afternoon, Sachin <span className="text-[#d69257]">✦</span>
              </h1>
              <p className="mt-2 text-sm text-[#748076]">
                Here&apos;s what&apos;s happening with your creative portfolio today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e6eee6] px-3 py-2 text-[10px] font-bold tracking-wide text-[#214d38]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#438357]" />
                SITE IS LIVE
              </span>

              <Link
                href="/appearance"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#214d38] px-4 text-xs font-semibold text-white transition hover:bg-[#173a29]"
              >
                <Palette size={15} />
                Customize site
              </Link>
            </div>
          </section>

          <section className="mt-9">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-[1.7px] text-[#89948a]">
                OVERVIEW
              </h2>
              <span className="text-[11px] text-[#89948a]">
                Sample dashboard data
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total sketches"
                value="128"
                note="12 added this month"
                trend="+12"
                icon={Layers2}
                iconBackground="bg-[#e6eee6] text-[#214d38]"
              />
              <StatCard
                title="Collections"
                value="12"
                note="Your curated art groups"
                trend="+2"
                icon={BookOpen}
                iconBackground="bg-[#f8ecdf] text-[#a76c36]"
              />
              <StatCard
                title="Published"
                value="96"
                note="Visible on your portfolio"
                icon={CheckCircle2}
                iconBackground="bg-[#e8edf5] text-[#526e96]"
              />
              <StatCard
                title="Drafts"
                value="32"
                note="Work waiting for review"
                icon={Clock3}
                iconBackground="bg-[#eee8f4] text-[#80659b]"
              />
            </div>
          </section>

          <section className="mt-7 grid items-start gap-6 2xl:grid-cols-[minmax(0,1.8fr)_minmax(330px,0.9fr)]">
            <div className="min-w-0 rounded-2xl border border-[#e0e5de] bg-white p-5 md:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-[#17231b]">
                    Recent sketches
                  </h2>
                  <p className="mt-1 text-xs text-[#89948a]">
                    Your latest additions to the gallery
                  </p>
                </div>

                <Link
                  href="/sketches/new"
                  className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl bg-[#214d38] px-4 text-xs font-semibold text-white transition hover:bg-[#173a29] sm:self-auto"
                >
                  <Plus size={15} />
                  Add sketch
                </Link>
              </div>

              <div className="admin-scrollbar mt-6 overflow-x-auto">
                <table className="w-full min-w-[570px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#f6f7f2] text-[10px] font-bold tracking-wide text-[#89948a]">
                      <th className="rounded-l-lg px-3 py-3">ARTWORK</th>
                      <th className="px-3 py-3">CATEGORY</th>
                      <th className="px-3 py-3">STATUS</th>
                      <th className="rounded-r-lg px-3 py-3">UPDATED</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentSketches.map((sketch) => (
                      <tr
                        key={sketch.title}
                        className="border-b border-[#edf0eb] last:border-b-0"
                      >
                        <td className="py-3.5 pl-3 pr-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${sketch.artwork} text-[10px] font-bold text-[#455446]`}
                            >
                              {sketch.initials}
                            </div>
                            <span className="whitespace-nowrap text-xs font-semibold text-[#26362a]">
                              {sketch.title}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-xs text-[#748076]">
                          {sketch.category}
                        </td>
                        <td className="px-3 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              sketch.status === "Published"
                                ? "bg-[#e6eee6] text-[#214d38]"
                                : "bg-[#f8ecdf] text-[#a76c36]"
                            }`}
                          >
                            {sketch.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-[#89948a]">
                          {sketch.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Link
                href="/sketches"
                className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#214d38] hover:underline"
              >
                View all sketches <ArrowRight size={14} />
              </Link>
            </div>

            <div className="space-y-6">
              <section className="rounded-2xl border border-[#e0e5de] bg-white p-5 md:p-6">
                <h2 className="text-base font-bold text-[#17231b]">
                  Quick actions
                </h2>
                <p className="mt-1 text-xs text-[#89948a]">
                  Jump back into your workflow
                </p>

                <div className="mt-5 space-y-2">
                  {quickActions.map((action) => {
                    const Icon = action.icon;

                    return (
                      <Link
                        key={action.title}
                        href={action.href}
                        className="group flex items-center gap-3 rounded-xl border border-transparent p-3 transition hover:border-[#e0e5de] hover:bg-[#f8f9f5]"
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${action.color}`}
                        >
                          <Icon size={18} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold text-[#26362a]">
                            {action.title}
                          </span>
                          <span className="mt-1 block text-[11px] leading-4 text-[#89948a]">
                            {action.description}
                          </span>
                        </span>

                        <ArrowUpRight
                          size={15}
                          className="shrink-0 text-[#a4ada4] transition group-hover:text-[#214d38]"
                        />
                      </Link>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl border border-[#e0e5de] bg-white p-5 md:p-6">
                <div className="flex items-center gap-2">
                  <TrendingUp size={17} className="text-[#214d38]" />
                  <h2 className="text-sm font-bold text-[#17231b]">
                    Publishing activity
                  </h2>
                </div>

                <p className="mt-2 text-xs leading-5 text-[#89948a]">
                  Keep your best work published and ready for visitors.
                </p>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#edf0eb]">
                  <div
                    className="h-full rounded-full bg-[#214d38] transition-all"
                    style={{ width: `${publishedPercentage}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#214d38]">
                    {publishedPercentage}% published
                  </span>
                  <span className="text-[11px] text-[#89948a]">
                    {draftCount} drafts
                  </span>
                </div>
              </section>
            </div>
          </section>

          <section className="relative mt-7 overflow-hidden rounded-2xl bg-[#173a29] px-6 py-8 text-white md:px-9 md:py-9">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-2 -top-9 h-44 w-44 rounded-full border border-white/10" />

            <div className="relative max-w-2xl">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2px] text-[#c2d2c4]">
                <Sparkles size={14} />
                A LITTLE REMINDER
              </div>

              <h2 className="mt-4 text-2xl font-bold tracking-[-0.7px] md:text-[30px]">
                Every sketch has a story.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#c4d3c7]">
                Keep adding the work you love. Your next favourite piece might
                be one upload away.
              </p>

              <Link
                href="/sketches/new"
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#214d38] transition hover:bg-[#edf2e9]"
              >
                <Plus size={16} />
                Add a new sketch
              </Link>
            </div>
          </section>

          <footer className="pb-4 pt-8 text-center text-[11px] text-[#89948a]">
            Sketchbook Studio · Admin workspace
          </footer>
        </main>
      </div>
    </div>
  );
}
