import { createHash, createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import content from "@/wordpress/content-export.json";

const demoCounts = new Map<number, number>();
const demoViewers = new Map<string, number>();

function demoView(id: number, viewer: string) {
  if (!content.posts.some((post) => post.id === id && post.status === "publish")) {
    return NextResponse.json({ error: "Published post not found." }, { status: 404 });
  }
  const now = Date.now();
  for (const [key, until] of demoViewers) {
    if (until <= now) demoViewers.delete(key);
  }
  const key = `${id}:${viewer}`;
  if (!demoViewers.has(key)) {
    demoViewers.set(key, now + 30 * 60 * 1000);
    demoCounts.set(id, (demoCounts.get(id) ?? 0) + 1);
  }
  return NextResponse.json({ count: demoCounts.get(id) ?? 0, demo: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  let id: number;
  try {
    const body = await request.json() as { id?: unknown };
    id = Number(body.id);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!Number.isSafeInteger(id) || id < 1) {
    return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
  }

  const base = process.env.WORDPRESS_API_URL;
  const secret = process.env.REVALIDATION_SECRET;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const agent = request.headers.get("user-agent") || "unknown";
  if (!base) {
    return demoView(id, createHash("sha256").update(`${ip}|${agent}`).digest("hex"));
  }
  if (!secret) {
    return NextResponse.json({ error: "View counter is unavailable." }, { status: 503 });
  }

  let endpoint: URL;
  try {
    const api = new URL(base);
    const prefix = api.pathname.replace(/\/wp-json\/wp\/v2\/?$/, "").replace(/\/$/, "");
    endpoint = new URL(`${prefix}/wp-json/headless/v1/views/${id}`, api.origin);
  } catch {
    return NextResponse.json({ error: "View counter is unavailable." }, { status: 503 });
  }

  const viewer = createHmac("sha256", secret).update(`${ip}|${agent}`).digest("hex");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      cache: "no-store",
      headers: { "x-revalidation-secret": secret, "x-viewer-id": viewer },
      signal: AbortSignal.timeout(3000),
    });
    if (response.ok) {
      const data = await response.json() as { count?: unknown };
      if (Number.isSafeInteger(data.count) && Number(data.count) >= 0) {
        return NextResponse.json({ count: data.count, demo: false }, { headers: { "Cache-Control": "no-store" } });
      }
    }
  } catch {
    // The bundled demo below handles a stopped localhost API.
  }

  if (endpoint.hostname === "localhost" || endpoint.hostname === "127.0.0.1") {
    return demoView(id, viewer);
  }
  return NextResponse.json({ error: "View counter is unavailable." }, { status: 503 });
}
