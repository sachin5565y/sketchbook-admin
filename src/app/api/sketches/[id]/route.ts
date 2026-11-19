
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Sketch from "@/models/Sketch";
import { requireAdmin } from "@/lib/admin-session";




type RouteContext = {
  params: Promise<{ id: string }>;
};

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

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected server error.";
}

async function getValidId(context: RouteContext) {
  const { id } = await context.params;

  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return id;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const id = await getValidId(context);

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Invalid sketch ID." },
        { status: 400 },
      );
    }

    await connectDB();

    const sketch = await Sketch.findById(id).lean();

    if (!sketch) {
      return NextResponse.json(
        { success: false, message: "Sketch not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, data: sketch });
  } catch (error) {
    console.error("GET /api/sketches/[id]:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load sketch.",
        error:
          process.env.NODE_ENV === "development"
            ? errorMessage(error)
            : undefined,
      },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const id = await getValidId(context);

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Invalid sketch ID." },
        { status: 400 },
      );
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Request body must be an object." },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;
    const update: Record<string, unknown> = {};

    if ("title" in input) {
      if (typeof input.title !== "string" || !input.title.trim()) {
        return NextResponse.json(
          { success: false, message: "A valid title is required." },
          { status: 400 },
        );
      }

      const title = input.title.trim();

      if (title.length > 100) {
        return NextResponse.json(
          { success: false, message: "Title must be 100 characters or less." },
          { status: 400 },
        );
      }

      update.title = title;
    }

    if ("description" in input) {
      if (
        typeof input.description !== "string" ||
        input.description.length > 2000
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid description." },
          { status: 400 },
        );
      }

      update.description = input.description.trim();
    }

    if ("category" in input) {
      if (
        typeof input.category !== "string" ||
        !input.category.trim() ||
        input.category.trim().length > 60
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid category." },
          { status: 400 },
        );
      }

      update.category = input.category.trim();
    }

    if ("status" in input) {
      if (
        typeof input.status !== "string" ||
        !["draft", "published"].includes(input.status)
      ) {
        return NextResponse.json(
          { success: false, message: "Status must be draft or published." },
          { status: 400 },
        );
      }

      update.status = input.status;
    }

    if ("imageUrl" in input) {
      if (
        typeof input.imageUrl !== "string" ||
        (input.imageUrl.trim() !== "" &&
          !/^https?:\/\/\S+$/i.test(input.imageUrl.trim()))
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid image URL." },
          { status: 400 },
        );
      }

      update.imageUrl = input.imageUrl.trim();
    }

    if ("imagePublicId" in input) {
      if (typeof input.imagePublicId !== "string") {
        return NextResponse.json(
          { success: false, message: "Invalid image public ID." },
          { status: 400 },
        );
      }

      update.imagePublicId = input.imagePublicId.trim();
    }

    if ("featured" in input) {
      if (typeof input.featured !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Featured must be true or false." },
          { status: 400 },
        );
      }

      update.featured = input.featured;
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided to update." },
        { status: 400 },
      );
    }

    await connectDB();

    if (typeof update.title === "string") {
      const baseSlug = makeSlug(update.title);

      if (!baseSlug) {
        return NextResponse.json(
          { success: false, message: "Title cannot generate a valid slug." },
          { status: 400 },
        );
      }

      let slug = baseSlug;
      let suffix = 2;

      while (await Sketch.exists({ slug, _id: { $ne: id } })) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }

      update.slug = slug;
    }

    const sketch = await Sketch.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    if (!sketch) {
      return NextResponse.json(
        { success: false, message: "Sketch not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Sketch updated.",
      data: sketch,
    });
  } catch (error: unknown) {
    console.error("PATCH /api/sketches/[id]:", error);

    const mongoError = error as { code?: number };

    if (mongoError.code === 11000) {
      return NextResponse.json(
        { success: false, message: "A sketch with this slug already exists." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update sketch.",
        error:
          process.env.NODE_ENV === "development"
            ? errorMessage(error)
            : undefined,
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const id = await getValidId(context);

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Invalid sketch ID." },
        { status: 400 },
      );
    }

    await connectDB();

    const sketch = await Sketch.findByIdAndDelete(id);

    if (!sketch) {
      return NextResponse.json(
        { success: false, message: "Sketch not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Sketch deleted.",
      data: { id: sketch._id.toString() },
    });
  } catch (error) {
    console.error("DELETE /api/sketches/[id]:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete sketch.",
        error:
          process.env.NODE_ENV === "development"
            ? errorMessage(error)
            : undefined,
      },
      { status: 500 },
    );
  }
}
