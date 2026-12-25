import connectDB from "@/lib/mongodb";
import Sketch from "@/models/Sketch";
import Collection from "@/models/Collection";
import { pagination } from "./public-input";

const sketchFields = "title slug description category imageUrl featured createdAt updatedAt";
const collectionFields = "title slug description coverImageUrl featured order";
const published = { status: "published" } as const;
type Kind = "sketches" | "collections";

export function failure(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

export async function list(request: Request, kind: Kind) {
  const params = new URL(request.url).searchParams;
  const paging = pagination(params);
  const q = (params.get("q") ?? params.get("search") ?? "").trim();
  if (!paging || q.length > 100 || q.includes("\0")) return failure(400, "Invalid search or pagination");
  const { page, limit } = paging;
  const skip = (page - 1) * limit;
  const pattern = new RegExp(q.replace(/[.*+?^$()|[\]\\]/g, "\\$&"), "i");
  const fields = ["title", "slug", "description"];
  if (kind === "sketches") fields.push("category");
  const filter = q ? { ...published, $or: fields.map(key => ({ [key]: pattern })) } : published;
  try {
    await connectDB();
    const [data, total] = kind === "sketches"
      ? await Promise.all([
          Sketch.find(filter).select(sketchFields).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
          Sketch.countDocuments(filter),
        ])
      : await Promise.all([
          Collection.find(filter).select(collectionFields).sort({ order: 1, updatedAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
          Collection.countDocuments(filter),
        ]);
    return Response.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch {
    return failure(500, "Unable to load catalog");
  }
}

export async function detail(kind: Kind, slug: string) {
  if (!/^[a-z0-9-]+$/.test(slug)) return failure(404, "Not found");
  try {
    await connectDB();
    const filter = { ...published, slug };
    const data = kind === "sketches"
      ? await Sketch.findOne(filter).select(sketchFields).lean()
      : await Collection.findOne(filter).select(collectionFields + " sketchIds")
          .populate({ path: "sketchIds", model: Sketch, match: published, select: sketchFields }).lean();
    return data ? Response.json({ success: true, data }) : failure(404, "Not found");
  } catch {
    return failure(500, "Unable to load item");
  }
}
