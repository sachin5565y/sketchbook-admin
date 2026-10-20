
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-session";
import Sketch from "@/models/Sketch";
import Collection from "@/models/Collection";

export async function GET(request: Request) {
  try {
    // Ensure request-specific work runs at request time.
    

    // Verify admin authentication.
    const authResponse = await requireAdmin(request);

    if (authResponse) {
      return authResponse;
    }

    // Connect to MongoDB.
    await connectDB();

    // Fetch dashboard statistics and recent sketches.
    const [
      totalSketches,
      publishedCount,
      draftCount,
      totalCollections,
      recentSketches,
    ] = await Promise.all([
      Sketch.countDocuments(),
      Sketch.countDocuments({ status: "published" }),
      Sketch.countDocuments({ status: "draft" }),
      Collection.countDocuments(),
      Sketch.find()
        .sort({ updatedAt: -1 })
        .limit(5)
        .select("title category status imageUrl updatedAt")
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalSketches,
          totalCollections,
          publishedCount,
          draftCount,
        },
        recentSketches: recentSketches.map((sketch) => ({
          _id: String(sketch._id),
          title: sketch.title,
          category: sketch.category,
          status: sketch.status,
          imageUrl: sketch.imageUrl,
          updatedAt: sketch.updatedAt,
        })),
      },
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Dashboard data load nahi ho saka. Terminal logs check karein.",
      },
      { status: 500 },
    );
  }
}
