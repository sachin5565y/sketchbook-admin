
// import { NextResponse } from "next/server";

// export const ADMIN_COOKIE_NAME = "sketchbook_admin_session";

// const SESSION_DURATION_SECONDS = 60 * 60 * 8;

// function base64UrlEncode(bytes: Uint8Array): string {
//   let binary = "";

//   for (const byte of bytes) {
//     binary += String.fromCharCode(byte);
//   }

//   return btoa(binary)
//     .replace(/=/g, "")
//     .replace(/\+/g, "-")
//     .replace(/\//g, "_");
// }

// function base64UrlDecode(value: string): Uint8Array {
//   const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
//   const padded =
//     normalized + "=".repeat((4 - (normalized.length % 4)) % 4);

//   const binary = atob(padded);

//   return Uint8Array.from(binary, (character) =>
//     character.charCodeAt(0),
//   );
// }

// async function sign(value: string, secret: string): Promise<Uint8Array> {
//   const key = await crypto.subtle.importKey(
//     "raw",
//     new TextEncoder().encode(secret),
//     {
//       name: "HMAC",
//       hash: "SHA-256",
//     },
//     false,
//     ["sign"],
//   );

//   const signature = await crypto.subtle.sign(
//     "HMAC",
//     key,
//     new TextEncoder().encode(value),
//   );

//   return new Uint8Array(signature);
// }

// export async function createAdminSession(): Promise<{
//   value: string;
//   maxAge: number;
// }> {
//   const secret = process.env.ADMIN_SESSION_SECRET;

//   if (!secret || secret.length < 32) {
//     throw new Error(
//       "ADMIN_SESSION_SECRET must be at least 32 characters long.",
//     );
//   }

//   const expiresAt =
//     Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;

//   const signature = base64UrlEncode(
//     await sign(String(expiresAt), secret),
//   );

//   return {
//     value: `${expiresAt}.${signature}`,
//     maxAge: SESSION_DURATION_SECONDS,
//   };
// }

// export async function verifyAdminSession(
//   token: string | undefined | null,
// ): Promise<boolean> {
//   if (!token) return false;

//   const secret = process.env.ADMIN_SESSION_SECRET;

//   if (!secret || secret.length < 32) {
//     return false;
//   }

//   const parts = token.split(".");

//   if (parts.length !== 2) {
//     return false;
//   }

//   const [expiresRaw, signature] = parts;

//   if (
//     !expiresRaw ||
//     !signature ||
//     !/^\d+$/.test(expiresRaw)
//   ) {
//     return false;
//   }

//   const expiresAt = Number(expiresRaw);

//   if (
//     !Number.isSafeInteger(expiresAt) ||
//     expiresAt <= Math.floor(Date.now() / 1000)
//   ) {
//     return false;
//   }

//   try {
//     const expected = await sign(expiresRaw, secret);
//     const supplied = base64UrlDecode(signature);

//     if (expected.length !== supplied.length) {
//       return false;
//     }

//     let difference = 0;

//     for (let index = 0; index < expected.length; index++) {
//       difference |= expected[index] ^ supplied[index];
//     }

//     return difference === 0;
//   } catch {
//     return false;
//   }
// }

// export async function requireAdmin(
//   request: Request,
// ): Promise<NextResponse | null> {
//   const cookieHeader = request.headers.get("cookie") ?? "";

//   const cookie = cookieHeader
//     .split(";")
//     .map((part) => part.trim())
//     .find((part) =>
//       part.startsWith(`${ADMIN_COOKIE_NAME}=`),
//     );

//   let token: string | null = null;

//   if (cookie) {
//     try {
//       token = decodeURIComponent(
//         cookie.slice(ADMIN_COOKIE_NAME.length + 1),
//       );
//     } catch {
//       token = null;
//     }
//   }

//   if (await verifyAdminSession(token)) {
//     return null;
//   }

//   return NextResponse.json(
//     {
//       success: false,
//       message: "Admin authentication required.",
//     },
//     { status: 401 },
//   );
// }

import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "sketchbook_admin_session";

const SESSION_DURATION_SECONDS = 60 * 60 * 8;

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");

  const padded =
    normalized + "=".repeat((4 - (normalized.length % 4)) % 4);

  const binary = atob(padded);

  return Uint8Array.from(binary, (character) =>
    character.charCodeAt(0),
  );
}

async function sign(
  value: string,
  secret: string,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value),
  );

  return new Uint8Array(signature);
}

export async function createAdminSession(): Promise<{
  value: string;
  maxAge: number;
}> {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET must be at least 32 characters long.",
    );
  }

  const expiresAt =
    Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;

  const signature = base64UrlEncode(
    await sign(String(expiresAt), secret),
  );

  return {
    value: `${expiresAt}.${signature}`,
    maxAge: SESSION_DURATION_SECONDS,
  };
}

export async function verifyAdminSession(
  token: string | undefined | null,
): Promise<boolean> {
  if (!token) {
    return false;
  }

  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    return false;
  }

  const parts = token.split(".");

  if (parts.length !== 2) {
    return false;
  }

  const [expiresRaw, signature] = parts;

  if (
    !expiresRaw ||
    !signature ||
    !/^\d+$/.test(expiresRaw)
  ) {
    return false;
  }

  const expiresAt = Number(expiresRaw);

  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Math.floor(Date.now() / 1000)
  ) {
    return false;
  }

  try {
    const expected = await sign(expiresRaw, secret);
    const supplied = base64UrlDecode(signature);

    if (expected.length !== supplied.length) {
      return false;
    }

    let difference = 0;

    for (let index = 0; index < expected.length; index++) {
      difference |= expected[index] ^ supplied[index];
    }

    return difference === 0;
  } catch {
    return false;
  }
}

export async function requireAdmin(
  request: Request,
): Promise<NextResponse | null> {
  const cookieHeader = request.headers.get("cookie") ?? "";

  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) =>
      part.startsWith(`${ADMIN_COOKIE_NAME}=`),
    );

  let token: string | null = null;

  if (cookie) {
    try {
      token = decodeURIComponent(
        cookie.slice(ADMIN_COOKIE_NAME.length + 1),
      );
    } catch {
      token = null;
    }
  }

  if (await verifyAdminSession(token)) {
    return null;
  }

  return NextResponse.json(
    {
      success: false,
      message: "Admin authentication required.",
    },
    { status: 401 },
  );
}
