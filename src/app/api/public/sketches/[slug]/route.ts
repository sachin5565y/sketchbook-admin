import { detail } from "@/lib/catalog";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  return detail("sketches", (await context.params).slug);
}
