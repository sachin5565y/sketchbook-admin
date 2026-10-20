
// import { NextResponse } from "next/server";
// import {
//   ADMIN_COOKIE_NAME,
//   createAdminSession,
// } from "@/lib/admin-session";

// function safeEqual(a: string, b: string): boolean {
//   const encoder = new TextEncoder();
//   const first = encoder.encode(a);
//   const second = encoder.encode(b);

//   if (first.length !== second.length) {
//     return false;
//   }

//   let difference = 0;

//   for (let index = 0; index < first.length; index++) {
//     difference |= first[index] ^ second[index];
//   }

//   return difference === 0;
// }

// export async function POST(request: Request) {
//   try {
//     const expectedOrigin = new URL(request.url).origin;
//     const origin = request.headers.get("origin");

//     if (origin && origin !== expectedOrigin) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Invalid request origin.",
//         },
//         { status: 403 },
//       );
//     }

//     const adminPassword = process.env.ADMIN_PASSWORD;
//     const sessionSecret = process.env.ADMIN_SESSION_SECRET;

//     if (
//       !adminPassword ||
//       !sessionSecret ||
//       sessionSecret.length < 32
//     ) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Admin authentication is not configured.",
//         },
//         { status: 500 },
//       );
//     }

//     const body = await request.json().catch(() => null);

//     const password =
//       body && typeof body.password === "string"
//         ? body.password
//         : "";

//     if (!password || !safeEqual(password, adminPassword)) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Incorrect password.",
//         },
//         { status: 401 },
//       );
//     }

//     const session = await createAdminSession();

//     const response = NextResponse.json({
//       success: true,
//       message: "Login successful.",
//     });

//     response.cookies.set(ADMIN_COOKIE_NAME, session.value, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "strict",
//       path: "/",
//       maxAge: session.maxAge,
//     });

//     return response;
//   } catch (error) {
//     console.error("Admin login failed:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Unable to log in.",
//       },
//       { status: 500 },
//     );
//   }
// }
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSession,
} from "@/lib/admin-session";

function safeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const first = encoder.encode(a);
  const second = encoder.encode(b);

  if (first.length !== second.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < first.length; index++) {
    difference |= first[index] ^ second[index];
  }

  return difference === 0;
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");

  // If Origin is absent, don't reject solely for that reason.
  // Browser requests with an Origin header must match an allowed origin.
  if (!origin) {
    return true;
  }

  const configuredOrigin = process.env.APP_ORIGIN;

  const allowedOrigins = new Set<string>();

  if (configuredOrigin) {
    try {
      allowedOrigins.add(new URL(configuredOrigin).origin);
    } catch {
      return false;
    }
  }

  // Allow local development only outside production.
  if (process.env.NODE_ENV !== "production") {
    allowedOrigins.add("http://localhost:3000");
    allowedOrigins.add("http://127.0.0.1:3000");
  }

  try {
    return allowedOrigins.has(new URL(origin).origin) && origin === new URL(origin).origin;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request origin.",
        },
        { status: 403 },
      );
    }

    const adminPassword = process.env.ADMIN_PASSWORD;
    const sessionSecret = process.env.ADMIN_SESSION_SECRET;

    if (
      !adminPassword ||
      !sessionSecret ||
      sessionSecret.length < 32
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin authentication is not configured.",
        },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => null);

    const password =
      body && typeof body.password === "string"
        ? body.password
        : "";

    if (!password || !safeEqual(password, adminPassword)) {
      return NextResponse.json(
        {
          success: false,
          message: "Incorrect password.",
        },
        { status: 401 },
      );
    }

    const session = await createAdminSession();

    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
    });

    response.cookies.set(ADMIN_COOKIE_NAME, session.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: session.maxAge,
    });

    return response;
  } catch (error) {
    console.error("Admin login failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to log in.",
      },
      { status: 500 },
    );
  }
}