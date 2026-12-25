
import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSession,
} from "@/lib/admin-session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (/^\/api\/public\/(portfolio|contact|(?:sketches|collections)(?:\/[a-z0-9-]+)?)\/?$/.test(pathname)) {
    const origin = request.headers.get("origin");
    const allowed = process.env.PUBLIC_SITE_ORIGINS?.split(",").map(s => s.trim());
    const methods = /\/contact\/?$/.test(pathname) ? "POST, OPTIONS" : "GET, HEAD, OPTIONS";
    const headers = new Headers({ Vary: "Origin" });
    if (origin && origin !== request.nextUrl.origin && !allowed?.includes(origin)) {
      return NextResponse.json({ success: false, message: "Origin denied" }, { status: 403, headers });
    }
    if (origin) headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", methods);
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    if (request.method === "OPTIONS") return new NextResponse(null, { status: 204, headers });
    if (!methods.split(", ").includes(request.method)) {
      headers.set("Allow", methods);
      return new NextResponse(null, { status: 405, headers });
    }
    return NextResponse.next({ headers });
  }

  const isLoginPage = pathname === "/login";
  const isLoginApi = pathname === "/api/admin/login";
  const isLogoutApi = pathname === "/api/admin/logout";

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const isAuthenticated = await verifyAdminSession(token);

  if (isLoginApi || isLogoutApi) {
    return NextResponse.next();
  }

  if (isLoginPage) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  }

  if (isAuthenticated) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      {
        success: false,
        message: "Admin authentication required.",
      },
      { status: 401 },
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
