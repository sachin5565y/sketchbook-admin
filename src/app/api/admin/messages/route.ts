import connectDB from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-session";
import { pagination } from "@/lib/public-input";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const paging = pagination(new URL(request.url).searchParams);
  if (!paging) return Response.json({ success: false, message: "Invalid pagination" }, { status: 400 });
  const { page, limit } = paging;
  try {
    const messages = (await connectDB()).connection.db!.collection("contact_messages");
    const [data, total] = await Promise.all([
      messages.find().sort({ _id: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      messages.countDocuments(),
    ]);
    return Response.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } },
      { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ success: false, message: "Unable to load messages" }, { status: 500 });
  }
}
