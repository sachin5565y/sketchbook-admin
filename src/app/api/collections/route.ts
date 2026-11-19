import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Collection from "@/models/Collection";
import Sketch from "@/models/Sketch";
import { requireAdmin } from "@/lib/admin-session";
import mongoose from "mongoose";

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

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    await connectDB();
    const params = new URL(request.url).searchParams;
    const search = (params.get("search") ?? "").trim();
    const status = (params.get("status") ?? "all").trim();
    const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(params.get("limit") ?? "20", 10) || 20));
    const filter: Record<string, unknown> = {};

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: new RegExp(escaped, "i") },
        { description: new RegExp(escaped, "i") },
        { slug: new RegExp(escaped, "i") },
      ];
    }
    if (status !== "all") {
      if (!["draft", "published"].includes(status)) {
        return NextResponse.json({ success: false, message: "Invalid status filter." }, { status: 400 });
      }
      filter.status = status;
    }

    const [collections, total] = await Promise.all([
      Collection.find(filter).sort({ order: 1, updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Collection.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: collections,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/collections:", error);
    return NextResponse.json({
      success: false,
      message: "Unable to load collections.",
      error: process.env.NODE_ENV === "development" ? errorMessage(error) : undefined,
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: "Request body must be an object." }, { status: 400 });
    }
    const input = body as Record<string, unknown>;
    const title = typeof input.title === "string" ? input.title.trim() : "";
    const description = typeof input.description === "string" ? input.description.trim() : "";
    const coverImageUrl = typeof input.coverImageUrl === "string" ? input.coverImageUrl.trim() : "";
    const coverImagePublicId = typeof input.coverImagePublicId === "string" ? input.coverImagePublicId.trim() : "";
    const rawStatus = typeof input.status === "string" ? input.status : "draft";
    const featured = input.featured === true;
    const order = typeof input.order === "number" && Number.isFinite(input.order) ? Math.max(0, input.order) : 0;
    const rawSketchIds = Array.isArray(input.sketchIds) ? input.sketchIds : [];

    if (!title || title.length > 100) {
      return NextResponse.json({ success: false, message: "Title is required and must be 100 characters or less." }, { status: 400 });
    }
    if (description.length > 2000) {
      return NextResponse.json({ success: false, message: "Description must be 2000 characters or less." }, { status: 400 });
    }
    let status: "draft" | "published";
    if (!(["draft", "published"] as const).includes(rawStatus as "draft" | "published")) {
      return NextResponse.json({ success: false, message: "Status must be draft or published." }, { status: 400 });
    }
    status = rawStatus as "draft" | "published";
    if (coverImageUrl && !/^https?:\/\/\S+$/i.test(coverImageUrl)) {
      return NextResponse.json({ success: false, message: "Cover image URL must be a valid HTTP(S) URL." }, { status: 400 });
    }
    if (!rawSketchIds.every((id) => typeof id === "string" && mongoose.isValidObjectId(id))) {
      return NextResponse.json({ success: false, message: "One or more selected sketch IDs are invalid." }, { status: 400 });
    }

    await connectDB();
    const sketchIds = [...new Set(rawSketchIds as string[])];
    if (sketchIds.length) {
      const count = await Sketch.countDocuments({ _id: { $in: sketchIds } });
      if (count !== sketchIds.length) {
        return NextResponse.json({ success: false, message: "One or more selected sketches do not exist." }, { status: 400 });
      }
    }

    const baseSlug = makeSlug(title);
    if (!baseSlug) {
      return NextResponse.json({ success: false, message: "Title cannot generate a valid slug." }, { status: 400 });
    }
    let slug = baseSlug;
    let suffix = 2;
    while (await Collection.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const collection = await Collection.create({
      title, slug, description, coverImageUrl, coverImagePublicId,
      status, featured, order, sketchIds,
    });
    return NextResponse.json({ success: true, message: "Collection created.", data: collection }, { status: 201 });
  } catch (error) {
    console.error("POST /api/collections:", error);
    const mongoError = error as { code?: number };
    if (mongoError.code === 11000) {
      return NextResponse.json({ success: false, message: "A collection with this slug already exists." }, { status: 409 });
    }
    return NextResponse.json({
      success: false,
      message: "Unable to create collection.",
      error: process.env.NODE_ENV === "development" ? errorMessage(error) : undefined,
    }, { status: 500 });
  }
}
