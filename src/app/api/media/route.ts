
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import cloudinary from "@/lib/cloudinary";
import Media from "@/models/Media";
import { requireAdmin } from "@/lib/admin-session";



export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    await connectDB();

    const media = await Media.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: media,
    });
  } catch (error) {
    console.error("GET /api/media error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to load media",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Image file is required" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Only image files are allowed" },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "Image must be 10 MB or smaller" },
        { status: 400 }
      );
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Cloudinary environment variables are missing",
        },
        { status: 500 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const upload = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "sketchbook/media",
          resource_type: "image",
        },
        (error, result) => {
          if (error) return reject(error);

          if (!result) {
            return reject(
              new Error("Cloudinary did not return an upload result")
            );
          }

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );

      stream.on("error", reject);
      stream.end(buffer);
    });

    await connectDB();

    const media = await Media.create({
      name: file.name,
      url: upload.secure_url,
      publicId: upload.public_id,
      type: file.type,
      size: file.size,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Image uploaded successfully",
        data: media,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/media error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to upload image",
      },
      { status: 500 }
    );
  }
}
