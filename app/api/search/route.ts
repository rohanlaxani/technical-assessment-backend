import { NextRequest, NextResponse } from "next/server";
import { getPosts } from "@/lib/wordpress";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (!q) {
    return NextResponse.json({ items: [] });
  }

  const { items } = await getPosts({ search: q, perPage: 6 });
  return NextResponse.json({ items });
}
