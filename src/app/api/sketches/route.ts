
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Sketch from "@/models/Sketch";
import { requireAdmin } from "@/lib/admin-session";

function makeSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 110);
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Unexpected server error.";
}

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") ?? "").trim();
    const category = (searchParams.get("category") ?? "").trim();
    const status = (searchParams.get("status") ?? "").trim();

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") ?? "1", 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20
      )
    );

    const filter: Record<string, unknown> = {};

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");

      filter.$or = [
        { title: regex },
        { description: regex },
        { category: regex },
      ];
    }

    if (category && category !== "all") {
      filter.category = category;
    }

    if (status && status !== "all") {
      if (!["draft", "published"].includes(status)) {
        return NextResponse.json(
          { success: false, message: "Invalid status filter." },
          { status: 400 }
        );
      }

      filter.status = status;
    }

    const [sketches, total] = await Promise.all([
      Sketch.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Sketch.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: sketches,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/sketches:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load sketches.",
        error:
          process.env.NODE_ENV === "development"
            ? getErrorMessage(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Request body must be an object." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;

    const title =
      typeof payload.title === "string" ? payload.title.trim() : "";

    const description =
      typeof payload.description === "string"
        ? payload.description.trim()
        : "";

    const category =
      typeof payload.category === "string"
        ? payload.category.trim()
        : "Studies";

    const statusValue =
      typeof payload.status === "string" ? payload.status : "draft";

    const imageUrl =
      typeof payload.imageUrl === "string" ? payload.imageUrl.trim() : "";

    const imagePublicId =
      typeof payload.imagePublicId === "string"
        ? payload.imagePublicId.trim()
        : "";

    const featured = payload.featured === true;

    if (!title) {
      return NextResponse.json(
        { success: false, message: "Sketch title is required." },
        { status: 400 }
      );
    }

    if (title.length > 100 || description.length > 2000) {
      return NextResponse.json(
        { success: false, message: "Title or description is too long." },
        { status: 400 }
      );
    }

    if (!category || category.length > 60) {
      return NextResponse.json(
        { success: false, message: "A valid category is required." },
        { status: 400 }
      );
    }

    if (statusValue !== "draft" && statusValue !== "published") {
      return NextResponse.json(
        {
          success: false,
          message: "Status must be draft or published.",
        },
        { status: 400 }
      );
    }

    const status: "draft" | "published" = statusValue;

    if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) {
      return NextResponse.json(
        {
          success: false,
          message: "Image URL must be a valid HTTP(S) URL.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const baseSlug = makeSlug(title);

    if (!baseSlug) {
      return NextResponse.json(
        {
          success: false,
          message: "Title cannot generate a valid slug.",
        },
        { status: 400 }
      );
    }

    let slug = baseSlug;
    let suffix = 2;

    while (await Sketch.exists({ slug })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const sketch = await Sketch.create({
      title,
      slug,
      description,
      category,
      status,
      imageUrl,
      imagePublicId,
      featured,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Sketch created.",
        data: sketch,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/sketches:", error);

    const mongoError = error as { code?: number };

    if (mongoError.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "A sketch with this slug already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create sketch.",
        error:
          process.env.NODE_ENV === "development"
            ? getErrorMessage(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}
