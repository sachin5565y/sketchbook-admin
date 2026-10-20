import { Suspense } from "react";
import LoginForm from "@/app/login/LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f6f7f2]">
          <p className="text-sm text-[#748076]">Loading login...</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}