import { list } from "@/lib/catalog";

export function GET(request: Request) {
  return list(request, "collections");
}
