import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Sketch from "@/models/Sketch";
import Collection from "@/models/Collection";
import HomepageSettings from "@/models/HomepageSettings";
import About from "@/models/About";
import SiteSettings from "@/models/SiteSettings";



export async function GET() {
  try {
    await connectDB();

    const [homepageDoc, sketches, collections, aboutDoc, siteSettings] = await Promise.all([
      HomepageSettings.findOne({ key: "homepage", status: "published" }).select("-heroImagePublicId -__v").lean(),
      Sketch.find({ status: "published" })
        .select("title slug description category imageUrl featured createdAt updatedAt")
        .sort({ updatedAt: -1 }).limit(100).lean(),
      Collection.find({ status: "published" })
        .select("title slug description coverImageUrl featured order sketchIds")
        .populate({ path: "sketchIds", match: { status: "published" }, select: "title slug description category imageUrl createdAt" })
        .sort({ order: 1, updatedAt: -1 }).lean(),
      About.findOne({ isPublished: true }).select("pageTitle introduction description image skills isPublished").lean(),
      SiteSettings.findOne().select("appearance general navigation contact seo footer").lean(),
    ]);

    const homepage = homepageDoc ?? {
      status: "published",
      heroEyebrow: "SKETCHBOOK STUDIO",
      heroTitle: "Art that tells a story.",
      heroDescription: "A collection of sketches, studies and little moments captured on paper.",
      primaryButtonText: "Explore the work",
      primaryButtonLink: "#work",
      heroImageUrl: "",
      introTitle: "A practice of noticing.",
      introDescription: "Small observations, quiet studies and everyday inspiration — collected one drawing at a time.",
      featuredTitle: "Selected works",
      featuredDescription: "A few pieces from the sketchbook, chosen to share with you.",
      featuredSketchIds: [],
      sections: [
        { key: "hero", title: "Hero section", visible: true, order: 0 },
        { key: "intro", title: "Introduction", visible: true, order: 1 },
        { key: "featured", title: "Featured artwork", visible: true, order: 2 },
        { key: "collections", title: "Collections", visible: true, order: 3 },
        { key: "contact", title: "Contact callout", visible: true, order: 4 },
      ],
    };

    const publishedIds = new Set(sketches.map(item => String(item._id)));
    homepage.featuredSketchIds = homepage.featuredSketchIds.filter(id => publishedIds.has(id));

    return NextResponse.json({
      success: true,
      data: {
        homepage,
        sketches,
        allSketches: sketches,
        collections,
        about: aboutDoc,
        settings: siteSettings ?? null,
      },
    }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("GET /api/public/portfolio:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load portfolio content." },
      { status: 500 },
    );
  }
}
