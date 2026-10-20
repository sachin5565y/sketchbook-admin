import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-session";
import About from "@/models/About";



function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected server error.";
}

function normalizePayload(body: Record<string, unknown>) {
  const pageTitle = typeof body.pageTitle === "string" ? body.pageTitle.trim() : "";
  const introduction = typeof body.introduction === "string" ? body.introduction.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const imagePublicId = typeof body.imagePublicId === "string" ? body.imagePublicId.trim() : "";
  const skills = Array.isArray(body.skills)
    ? body.skills.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
    : [];
  const isPublished = body.isPublished === true;

  if (!pageTitle) throw new Error("Page title is required.");
  if (pageTitle.length > 100) throw new Error("Page title must be 100 characters or fewer.");
  if (!introduction) throw new Error("Introduction is required.");
  if (introduction.length > 500) throw new Error("Introduction must be 500 characters or fewer.");
  if (!description) throw new Error("Description is required.");
  if (description.length > 5000) throw new Error("Description must be 5000 characters or fewer.");
  if (image.length > 2048) throw new Error("Image URL is too long.");
  if (image && !/^https:\/\//i.test(image)) throw new Error("Image must be an HTTPS URL.");
  if (skills.length > 20) throw new Error("You can add up to 20 skills.");
  if (skills.some((skill) => skill.length > 60)) throw new Error("Each skill must be 60 characters or fewer.");

  return { pageTitle, introduction, description, image, imagePublicId, skills, isPublished };
}

export async function GET(request: Request) {
  const authError = await requireAdmin(request);
  if (authError) return authError;

  try {
    await connectDB();
    let about = await About.findOne().lean();
    if (!about) {
      about = await About.create({
        pageTitle: "About me",
        introduction: "A little about the person behind the sketchbook.",
        description: "Share your story, creative process, and what inspires your work.",
        image: "",
        imagePublicId: "",
        skills: [],
        isPublished: false,
      }).then((document) => document.toObject());
    }

    return NextResponse.json({ success: true, data: about });
  } catch (error) {
    console.error("GET /api/about failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load About content.", detail: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const authError = await requireAdmin(request);
  if (authError) return authError;

  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: "Request body must be a JSON object." }, { status: 400 });
    }

    let payload;
    try {
      payload = normalizePayload(body as Record<string, unknown>);
    } catch (error) {
      return NextResponse.json({ success: false, message: getErrorMessage(error) }, { status: 400 });
    }

    await connectDB();
    const about = await About.findOneAndUpdate({}, { $set: payload }, {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }).lean();

    return NextResponse.json({ success: true, message: payload.isPublished ? "About page published." : "About draft saved.", data: about });
  } catch (error) {
    console.error("PATCH /api/about failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to save About content.", detail: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined },
      { status: 500 },
    );
  }
}
