
import { NextRequest, NextResponse } from "next/server";
import connectDB  from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import { requireAdmin } from "@/lib/admin-session";



const defaultSettings = {
  appearance: {
    brandName: "Sketchbook",
    primaryColor: "#294536",
    accentColor: "#BC7656",
    backgroundColor: "#F7F5EF",
    textColor: "#24382E",
    headingFont: "Cormorant Garamond",
    bodyFont: "DM Sans",
    contentWidth: "Wide",
    cornerStyle: "Rounded",
    showAnnouncementBar: false,
    showFeaturedSketches: true,
    showCollections: true,
    showAboutSection: true,
    showNewsletter: false,
    showHeader: true,
    showFooter: true,
  },
  general: {
    siteName: "Sketchbook",
    tagline: "",
    siteUrl: "",
    language: "en",
    timezone: "Asia/Kolkata",
  },
  navigation: [],
  contact: {
    email: "",
    phone: "",
    address: "",
    instagram: "",
    pinterest: "",
  },
  seo: {
    title: "",
    description: "",
    keywords: "",
    ogImage: "",
  },
  footer: {
    copyright: "",
    text: "",
  },
};

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    await connectDB();

    let settings = await SiteSettings.findOne();

    if (!settings) {
      settings = await SiteSettings.create(defaultSettings);
    }

    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("GET /api/site-settings error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load site settings",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const body = await request.json();

    const allowedSections = [
      "appearance",
      "general",
      "navigation",
      "contact",
      "seo",
      "footer",
    ] as const;

    const update: Record<string, unknown> = {};

    for (const section of allowedSections) {
      if (
        Object.prototype.hasOwnProperty.call(body, section) &&
        body[section] !== undefined
      ) {
        update[section] = body[section];
      }
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No valid settings provided",
        },
        { status: 400 }
      );
    }

    if (
      update.appearance &&
      typeof update.appearance === "object" &&
      !Array.isArray(update.appearance)
    ) {
      const appearance = update.appearance as Record<string, unknown>;

      const colorKeys = [
        "primaryColor",
        "accentColor",
        "backgroundColor",
        "textColor",
      ];

      for (const key of colorKeys) {
        if (key in appearance) {
          const value = appearance[key];

          if (
            typeof value !== "string" ||
            !/^#[0-9a-fA-F]{6}$/.test(value)
          ) {
            return NextResponse.json(
              {
                success: false,
                message: `Invalid hex color for ${key}`,
              },
              { status: 400 }
            );
          }
        }
      }
    }

    await connectDB();

    const settings = await SiteSettings.findOneAndUpdate(
      {},
      { $set: update },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Site settings saved successfully",
      data: settings,
    });
  } catch (error) {
    console.error("PUT /api/site-settings error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to save site settings",
      },
      { status: 500 }
    );
  }
}
