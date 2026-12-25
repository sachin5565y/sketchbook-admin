import { detail } from "@/lib/catalog";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  return detail("collections", (await context.params).slug);
}
