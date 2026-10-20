import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Sketch from "@/models/Sketch";

export async function GET() {
  try {
    await connectDB();
    const sketches = await Sketch.find({})
      .select("_id title slug imageUrl status category")
      .sort({ updatedAt: -1 })
      .lean();
    return NextResponse.json({ success: true, data: sketches });
  } catch (error) {
    console.error("GET /api/collections/sketch-options:", error);
    return NextResponse.json({ success: false, message: "Unable to load sketches." }, { status: 500 });
  }
}
