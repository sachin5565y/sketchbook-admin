"use client";

import { useEffect, useState } from "react";

type DashboardData = {
  stats: {
    totalSketches: number;
    totalCollections: number;
    publishedCount: number;
    draftCount: number;
  };
  recentSketches: {
    title: string;
    collection: string;
    status: string;
    date: string;
  }[];
  collections: {
    name: string;
    sketches: number;
  }[];
};

export default function DashboardPage() {
  const [dashboardData, setDashboardData] =
    useState<DashboardData | null>(null);

  const [dashboardError, setDashboardError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const response = await fetch("/api/dashboard", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Dashboard load nahi hua."
          );
        }

        if (!cancelled) {
          setDashboardData(result.data);
          setDashboardError("");
        }
      } catch (error) {
        if (!cancelled) {
          setDashboardError(
            error instanceof Error
              ? error.message
              : "Dashboard load nahi hua."
          );
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  if (dashboardError) {
    return (
      <main>
        <p>Dashboard error: {dashboardError}</p>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main>
        <p>Dashboard loading...</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Dashboard</h1>

      <section>
        <p>Total Sketches: {dashboardData.stats.totalSketches}</p>
        <p>Total Collections: {dashboardData.stats.totalCollections}</p>
        <p>Published: {dashboardData.stats.publishedCount}</p>
        <p>Drafts: {dashboardData.stats.draftCount}</p>
      </section>
    </main>
  );
}