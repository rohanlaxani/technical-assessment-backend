import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

interface RevalidatePayload {
  postType?: string;
  slug?: string;
  action?: string;
  secret?: string;
}

/**
 * On-Demand ISR Webhook for WordPress (`save_post` / `publish_post`).
 * Validates REVALIDATION_SECRET and performs targeted tag & path invalidation.
 */
export async function POST(request: NextRequest) {
  const expectedSecret = process.env.REVALIDATION_SECRET;
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "REVALIDATION_SECRET is not configured on the server." },
      { status: 500 }
    );
  }

  let body: RevalidatePayload = {};
  try {
    body = (await request.json()) as RevalidatePayload;
  } catch {
    body = {};
  }

  const providedSecret =
    request.headers.get("x-revalidation-secret") ||
    request.nextUrl.searchParams.get("secret") ||
    body.secret;

  const supplied = Buffer.from(providedSecret ?? "");
  const expected = Buffer.from(expectedSecret);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return NextResponse.json(
      { error: "Invalid revalidation secret." },
      { status: 401 }
    );
  }

  if (body.postType && !["post", "case_study"].includes(body.postType)) {
    return NextResponse.json({ error: "Unsupported post type." }, { status: 400 });
  }
  if (body.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug)) {
    return NextResponse.json({ error: "Invalid slug." }, { status: 400 });
  }

  const postType = body.postType || "post";
  // Unpublished content must disappear immediately; edits can be served stale while they refresh.
  const profile = body.action === "unpublish" ? { expire: 0 } : "max";
  const slug = body.slug;
  const revalidated: string[] = [];

  if (postType === "case_study") {
    revalidateTag("projects", profile);
    revalidated.push("tag:projects");
    revalidatePath("/projects");
    revalidated.push("/projects");
    if (slug) {
      revalidateTag(`project-${slug}`, profile);
      revalidatePath(`/projects/${slug}`);
      revalidated.push(`tag:project-${slug}`, `/projects/${slug}`);
    }
  } else {
    revalidateTag("posts", profile);
    revalidateTag("categories", profile);
    revalidated.push("tag:posts", "tag:categories");
    revalidatePath("/blog");
    revalidated.push("/blog");
    revalidatePath("/blog/category/[slug]", "page");
    revalidated.push("/blog/category/[slug]");
    if (slug) {
      revalidateTag(`post-${slug}`, profile);
      revalidatePath(`/blog/${slug}`);
      revalidated.push(`tag:post-${slug}`, `/blog/${slug}`);
    }
  }

  revalidatePath("/");
  revalidated.push("/");

  return NextResponse.json({
    revalidated: true,
    timestamp: new Date().toISOString(),
    targets: revalidated,
  });
}
