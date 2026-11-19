import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Collection from "@/models/Collection";
import Sketch from "@/models/Sketch";
import { requireAdmin } from "@/lib/admin-session";

type RouteContext = { params: Promise<{ id: string }> };

function makeSlug(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 110);
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected server error.";
}
async function validId(context: RouteContext) {
  const { id } = await context.params;
  return mongoose.isValidObjectId(id) ? id : null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const id = await validId(context);
    if (!id) return NextResponse.json({ success: false, message: "Invalid collection ID." }, { status: 400 });
    await connectDB();
    const collection = await Collection.findById(id).lean();
    if (!collection) return NextResponse.json({ success: false, message: "Collection not found." }, { status: 404 });
    return NextResponse.json({ success: true, data: collection });
  } catch (error) {
    console.error("GET /api/collections/[id]:", error);
    return NextResponse.json({ success: false, message: "Unable to load collection.", error: process.env.NODE_ENV === "development" ? errorMessage(error) : undefined }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const id = await validId(context);
    if (!id) return NextResponse.json({ success: false, message: "Invalid collection ID." }, { status: 400 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: "Request body must be an object." }, { status: 400 });
    }
    const input = body as Record<string, unknown>;
    const update: Record<string, unknown> = {};

    if ("title" in input) {
      if (typeof input.title !== "string" || !input.title.trim() || input.title.trim().length > 100) {
        return NextResponse.json({ success: false, message: "A valid title (maximum 100 characters) is required." }, { status: 400 });
      }
      update.title = input.title.trim();
    }
    if ("description" in input) {
      if (typeof input.description !== "string" || input.description.trim().length > 2000) {
        return NextResponse.json({ success: false, message: "Invalid description." }, { status: 400 });
      }
      update.description = input.description.trim();
    }
    if ("coverImageUrl" in input) {
      if (typeof input.coverImageUrl !== "string" || (input.coverImageUrl.trim() && !/^https?:\/\/\S+$/i.test(input.coverImageUrl.trim()))) {
        return NextResponse.json({ success: false, message: "Invalid cover image URL." }, { status: 400 });
      }
      update.coverImageUrl = input.coverImageUrl.trim();
    }
    if ("coverImagePublicId" in input) {
      if (typeof input.coverImagePublicId !== "string") return NextResponse.json({ success: false, message: "Invalid cover image public ID." }, { status: 400 });
      update.coverImagePublicId = input.coverImagePublicId.trim();
    }
    if ("status" in input) {
      if (typeof input.status !== "string" || !["draft", "published"].includes(input.status)) {
        return NextResponse.json({ success: false, message: "Status must be draft or published." }, { status: 400 });
      }
      update.status = input.status;
    }
    if ("featured" in input) {
      if (typeof input.featured !== "boolean") return NextResponse.json({ success: false, message: "Featured must be true or false." }, { status: 400 });
      update.featured = input.featured;
    }
    if ("order" in input) {
      if (typeof input.order !== "number" || !Number.isFinite(input.order) || input.order < 0) return NextResponse.json({ success: false, message: "Order must be a non-negative number." }, { status: 400 });
      update.order = input.order;
    }
    if ("sketchIds" in input) {
      if (!Array.isArray(input.sketchIds) || !input.sketchIds.every((value) => typeof value === "string" && mongoose.isValidObjectId(value))) {
        return NextResponse.json({ success: false, message: "One or more selected sketch IDs are invalid." }, { status: 400 });
      }
      const sketchIds = [...new Set(input.sketchIds as string[])];
      await connectDB();
      if (sketchIds.length && await Sketch.countDocuments({ _id: { $in: sketchIds } }) !== sketchIds.length) {
        return NextResponse.json({ success: false, message: "One or more selected sketches do not exist." }, { status: 400 });
      }
      update.sketchIds = sketchIds;
    }

    await connectDB();
    if (typeof update.title === "string") {
      const baseSlug = makeSlug(update.title);
      if (!baseSlug) return NextResponse.json({ success: false, message: "Title cannot generate a valid slug." }, { status: 400 });
      let slug = baseSlug;
      let suffix = 2;
      while (await Collection.exists({ slug, _id: { $ne: id } })) slug = `${baseSlug}-${suffix++}`;
      update.slug = slug;
    }
    if (Object.keys(update).length === 0) {
      return NextResponse.json({ success: false, message: "No valid fields provided to update." }, { status: 400 });
    }

    const collection = await Collection.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!collection) return NextResponse.json({ success: false, message: "Collection not found." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Collection updated.", data: collection });
  } catch (error) {
    console.error("PATCH /api/collections/[id]:", error);
    const mongoError = error as { code?: number };
    if (mongoError.code === 11000) return NextResponse.json({ success: false, message: "A collection with this slug already exists." }, { status: 409 });
    return NextResponse.json({ success: false, message: "Unable to update collection.", error: process.env.NODE_ENV === "development" ? errorMessage(error) : undefined }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const id = await validId(context);
    if (!id) return NextResponse.json({ success: false, message: "Invalid collection ID." }, { status: 400 });
    await connectDB();
    const collection = await Collection.findByIdAndDelete(id);
    if (!collection) return NextResponse.json({ success: false, message: "Collection not found." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Collection deleted.", data: { id: collection._id.toString() } });
  } catch (error) {
    console.error("DELETE /api/collections/[id]:", error);
    return NextResponse.json({ success: false, message: "Unable to delete collection.", error: process.env.NODE_ENV === "development" ? errorMessage(error) : undefined }, { status: 500 });
  }
}
