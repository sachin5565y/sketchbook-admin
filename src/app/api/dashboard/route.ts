
// // import { NextResponse } from "next/server";
// // import { cookies } from "next/headers";

// // import connectDB from "@/lib/mongodb";
// // import {
// //   ADMIN_COOKIE_NAME,
// //   verifyAdminSession,
// // } from "@/lib/admin-session";
// // import Sketch from "@/models/Sketch";
// // import Collection from "@/models/Collection";

// // export async function GET() {
// //   try {
// //     const cookieStore = await cookies();
// //     const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

// //     if (!(await verifyAdminSession(token))) {
// //       return NextResponse.json(
// //         { success: false, message: "Admin login required." },
// //         { status: 401 },
// //       );
// //     }

// //     await connectDB();

// //     const [
// //       totalSketches,
// //       publishedCount,
// //       draftCount,
// //       totalCollections,
// //       recentSketches,
// //     ] = await Promise.all([
// //       Sketch.countDocuments(),
// //       Sketch.countDocuments({ status: "published" }),
// //       Sketch.countDocuments({ status: "draft" }),
// //       Collection.countDocuments(),
// //       Sketch.find()
// //         .sort({ updatedAt: -1 })
// //         .limit(5)
// //         .select("title category status imageUrl updatedAt")
// //         .lean(),
// //     ]);

// //     return NextResponse.json({
// //       success: true,
// //       data: {
// //         stats: {
// //           totalSketches,
// //           totalCollections,
// //           publishedCount,
// //           draftCount,
// //         },
// //         recentSketches: recentSketches.map((sketch) => ({
// //           _id: String(sketch._id),
// //           title: sketch.title,
// //           category: sketch.category,
// //           status: sketch.status,
// //           imageUrl: sketch.imageUrl,
// //           updatedAt: sketch.updatedAt,
// //         })),
// //       },
// //     });
// //   } catch (error) {
// //     console.error("Dashboard API error:", error);

// //     return NextResponse.json(
// //       {
// //         success: false,
// //         message:
// //           "Dashboard data load nahi ho saka. Terminal logs check karein.",
// //       },
// //       { status: 500 },
// //     );
// //   }
// // }

// import { NextResponse } from "next/server";

// import connectDB from "@/lib/mongodb";
// import { requireAdmin } from "@/lib/admin-session";
// import Sketch from "@/models/Sketch";
// import Collection from "@/models/Collection";

// export async function GET(request: Request) {
//   try {
//     const authResponse = await requireAdmin(request);

//     if (authResponse) {
//       return authResponse;
//     }

//     await connectDB();

//     const [
//       totalSketches,
//       publishedCount,
//       draftCount,
//       totalCollections,
//       recentSketches,
//     ] = await Promise.all([
//       Sketch.countDocuments(),
//       Sketch.countDocuments({ status: "published" }),
//       Sketch.countDocuments({ status: "draft" }),
//       Collection.countDocuments(),
//       Sketch.find()
//         .sort({ updatedAt: -1 })
//         .limit(5)
//         .select("title category status imageUrl updatedAt")
//         .lean(),
//     ]);

//     return NextResponse.json({
//       success: true,
//       data: {
//         stats: {
//           totalSketches,
//           totalCollections,
//           publishedCount,
//           draftCount,
//         },
//         recentSketches: recentSketches.map((sketch) => ({
//           _id: String(sketch._id),
//           title: sketch.title,
//           category: sketch.category,
//           status: sketch.status,
//           imageUrl: sketch.imageUrl,
//           updatedAt: sketch.updatedAt,
//         })),
//       },
//     });
//   } catch (error) {
//     console.error("Dashboard API error:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message:
//           "Dashboard data load nahi ho saka. Terminal logs check karein.",
//       },
//       { status: 500 },
//     );
//   }
// }

import { NextResponse, connection } from "next/server";

import connectDB from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-session";
import Sketch from "@/models/Sketch";
import Collection from "@/models/Collection";

export async function GET(request: Request) {
  try {
    // Prevent this request-dependent API from being prerendered.
    // await connection();

    // Verify admin session using the incoming request.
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
