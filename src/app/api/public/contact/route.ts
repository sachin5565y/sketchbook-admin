import connectDB from "@/lib/mongodb";
import { contactInput } from "@/lib/public-input";

function error(status: number, message: string) {
  return Response.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return error(415, "Expected application/json");
  }
  const reader = request.body?.getReader();
  if (!reader) return error(400, "Missing body");
  let input;
  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 32768) {
        await reader.cancel();
        return error(413, "Request too large");
      }
      chunks.push(value);
    }
    input = contactInput(JSON.parse(Buffer.concat(chunks).toString("utf8")));
  } catch {
    return error(400, "Invalid JSON");
  }
  if (!input) return error(400, "Check name, email, subject and message");
  try {
    const db = (await connectDB()).connection.db!;
    const counters = db.collection<{ _id: string; count: number; expires: Date }>("contact_limits");
    await counters.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
    const window = Math.floor(Date.now() / 600000);
    const counter = await counters.findOneAndUpdate(
      { _id: window + ":" + input.email },
      { $inc: { count: 1 }, $setOnInsert: { expires: new Date((window + 1) * 600000) } },
      { upsert: true, returnDocument: "after" }
    );
    if (!counter || counter.count > 3) return error(429, "Please try again later");
    await db.collection("contact_messages").insertOne({ ...input, createdAt: new Date() });
    return Response.json({ success: true, message: "Message received" }, { status: 201 });
  } catch {
    return error(500, "Unable to save message");
  }
}
