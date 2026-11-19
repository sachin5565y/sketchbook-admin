import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import HomepageSettings from "@/models/HomepageSettings";
import Sketch from "@/models/Sketch";
import { requireAdmin } from "@/lib/admin-session";

const DEFAULT_SECTIONS = [
  { key: "hero", title: "Hero section", visible: true, order: 0 },
  { key: "intro", title: "Introduction", visible: true, order: 1 },
  { key: "featured", title: "Featured artwork", visible: true, order: 2 },
  { key: "collections", title: "Collections", visible: true, order: 3 },
  { key: "contact", title: "Contact callout", visible: true, order: 4 },
];

const DEFAULTS = {
  status: "draft",
  heroEyebrow: "SKETCHBOOK STUDIO",
  heroTitle: "Art that tells a story.",
  heroDescription: "A collection of sketches, studies and little moments captured on paper.",
  primaryButtonText: "Explore the work",
  primaryButtonLink: "/sketches",
  heroImageUrl: "",
  heroImagePublicId: "",
  introTitle: "A practice of noticing.",
  introDescription: "Small observations, quiet studies and everyday inspiration — collected one drawing at a time.",
  featuredTitle: "Selected works",
  featuredDescription: "A few pieces from the sketchbook, chosen to share with you.",
  featuredSketchIds: [] as string[],
  sections: DEFAULT_SECTIONS,
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected server error.";
}

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    await connectDB();
    const [settings, sketches] = await Promise.all([
      HomepageSettings.findOne({ key: "homepage" }).lean(),
      Sketch.find({ status: "published" }).select("title slug category imageUrl status featured").sort({ updatedAt: -1 }).limit(100).lean(),
    ]);

    return NextResponse.json({
      success: true,
      data: settings ?? DEFAULTS,
      sketches,
    });
  } catch (error) {
    console.error("GET /api/homepage:", error);
    return NextResponse.json({ success: false, message: "Unable to load homepage settings.", error: process.env.NODE_ENV === "development" ? errorMessage(error) : undefined }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: "Request body must be an object." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const textFields = [
      "heroEyebrow", "heroTitle", "heroDescription", "primaryButtonText", "primaryButtonLink",
      "heroImageUrl", "heroImagePublicId", "introTitle", "introDescription", "featuredTitle", "featuredDescription",
    ] as const;
    const payload: Record<string, unknown> = {};
    for (const field of textFields) {
      if (typeof input[field] !== "string") {
        return NextResponse.json({ success: false, message: `Invalid field: ${field}.` }, { status: 400 });
      }
      payload[field] = input[field].trim();
    }

    const limits: Record<(typeof textFields)[number], number> = {
      heroEyebrow: 100, heroTitle: 160, heroDescription: 600, primaryButtonText: 60, primaryButtonLink: 200,
      heroImageUrl: 2048, heroImagePublicId: 255, introTitle: 160, introDescription: 1200, featuredTitle: 160, featuredDescription: 600,
    };
    for (const field of textFields) {
      if ((payload[field] as string).length > limits[field]) {
        return NextResponse.json({ success: false, message: `${field} is too long.` }, { status: 400 });
      }
    }

    if (!payload.heroTitle || !payload.primaryButtonText || !payload.primaryButtonLink || !payload.introTitle || !payload.featuredTitle) {
      return NextResponse.json({ success: false, message: "Hero title, button text/link, intro title and featured title are required." }, { status: 400 });
    }
    if (payload.heroImageUrl && !/^https?:\/\/\S+$/i.test(payload.heroImageUrl as string)) {
      return NextResponse.json({ success: false, message: "Hero image URL must be a valid HTTP(S) URL." }, { status: 400 });
    }
    if (!payload.primaryButtonLink || !((payload.primaryButtonLink as string).startsWith("/") || /^https?:\/\//i.test(payload.primaryButtonLink as string))) {
      return NextResponse.json({ success: false, message: "Button link must start with / or be a valid HTTP(S) URL." }, { status: 400 });
    }

    const status = input.status;
    if (status !== "draft" && status !== "published") {
      return NextResponse.json({ success: false, message: "Status must be draft or published." }, { status: 400 });
    }
    payload.status = status;

    const featuredSketchIds = input.featuredSketchIds;
    if (!Array.isArray(featuredSketchIds) || !featuredSketchIds.every((id) => typeof id === "string" && id.length <= 100)) {
      return NextResponse.json({ success: false, message: "Featured sketches must be a list of sketch IDs." }, { status: 400 });
    }
    const uniqueIds = [...new Set(featuredSketchIds as string[])];
    if (uniqueIds.length) {
      const existingCount = await (async () => {
        await connectDB();
        return Sketch.countDocuments({ _id: { $in: uniqueIds }, status: "published" });
      })();
      if (existingCount !== uniqueIds.length) {
        return NextResponse.json({ success: false, message: "One or more selected artworks are not published or no longer exist." }, { status: 400 });
      }
    } else {
      await connectDB();
    }
    payload.featuredSketchIds = uniqueIds;

    const sections = input.sections;
    const allowedKeys = new Set(["hero", "intro", "featured", "collections", "contact"]);
    if (!Array.isArray(sections) || sections.length !== DEFAULT_SECTIONS.length || !sections.every((section) => {
      if (!section || typeof section !== "object") return false;
      const item = section as Record<string, unknown>;
      return typeof item.key === "string" && allowedKeys.has(item.key) && typeof item.title === "string" && item.title.trim().length > 0 && item.title.length <= 80 && typeof item.visible === "boolean" && typeof item.order === "number" && Number.isInteger(item.order) && item.order >= 0 && item.order < DEFAULT_SECTIONS.length;
    })) {
      return NextResponse.json({ success: false, message: "Homepage section settings are invalid." }, { status: 400 });
    }
    const sectionKeys = (sections as Array<{ key: string }>).map((section) => section.key);
    if (new Set(sectionKeys).size !== DEFAULT_SECTIONS.length) {
      return NextResponse.json({ success: false, message: "Each homepage section must appear once." }, { status: 400 });
    }
    payload.sections = (sections as Array<Record<string, unknown>>).map((section) => ({ ...section, title: (section.title as string).trim() }));

    const settings = await HomepageSettings.findOneAndUpdate(
      { key: "homepage" },
      { $set: payload, $setOnInsert: { key: "homepage" } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();

    return NextResponse.json({ success: true, message: status === "published" ? "Homepage published successfully." : "Homepage draft saved successfully.", data: settings });
  } catch (error) {
    console.error("PUT /api/homepage:", error);
    return NextResponse.json({ success: false, message: "Unable to save homepage settings.", error: process.env.NODE_ENV === "development" ? errorMessage(error) : undefined }, { status: 500 });
  }
}
