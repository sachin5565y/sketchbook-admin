
"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LockKeyhole,
  LoaderCircle,
  Palette,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to log in.",
        );
      }

      const requestedPath = searchParams.get("next");

      // Only allow local relative paths to avoid open redirects.
      const nextPath =
        requestedPath &&
        requestedPath.startsWith("/") &&
        !requestedPath.startsWith("//") &&
        !requestedPath.includes("\\")
          ? requestedPath
          : "/";

      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f7f2] px-5 py-10">
      <section className="w-full max-w-[420px] rounded-3xl border border-[#e0e5de] bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#214d38] text-white">
            <Palette size={23} />
          </span>

          <div>
            <p className="text-xl font-bold tracking-tight text-[#17231b]">
              sketchbook
            </p>
            <p className="mt-1 text-[10px] font-bold tracking-[2px] text-[#849087]">
              STUDIO CMS
            </p>
          </div>
        </div>

        <p className="text-[10px] font-bold tracking-[2px] text-[#a76c36]">
          ADMINISTRATOR ACCESS
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#17231b]">
          Welcome back
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#748076]">
          Sign in to manage your sketches and collections.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label
            className="block text-xs font-semibold text-[#34473a]"
            htmlFor="password"
          >
            Admin password
          </label>

          <div className="flex h-12 items-center gap-3 rounded-xl border border-[#dce3db] px-3 focus-within:border-[#214d38]">
            <LockKeyhole
              size={17}
              className="text-[#849087]"
            />

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter admin password"
              className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a1aaa1]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#214d38] text-sm font-semibold text-white transition hover:bg-[#173a29] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
                Signing in...
              </>
            ) : (
              "Sign in to admin"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-[#89948a]">
          Protected workspace · Session expires after 8 hours
        </p>
      </section>
    </main>
  );
}
