import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

interface RevalidatePayload {
  postType?: string;
  slug?: string;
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

  if (!providedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json(
      { error: "Invalid revalidation secret." },
      { status: 401 }
    );
  }

  const postType = body.postType || "post";
  const slug = body.slug;
  const revalidated: string[] = [];

  if (postType === "case_study") {
    revalidateTag("projects", "max");
    revalidated.push("tag:projects");
    revalidatePath("/projects");
    revalidated.push("/projects");
    if (slug) {
      revalidateTag(`project-${slug}`, "max");
      revalidatePath(`/projects/${slug}`);
      revalidated.push(`tag:project-${slug}`, `/projects/${slug}`);
    }
  } else {
    revalidateTag("posts", "max");
    revalidateTag("categories", "max");
    revalidated.push("tag:posts", "tag:categories");
    revalidatePath("/blog");
    revalidated.push("/blog");
    if (slug) {
      revalidateTag(`post-${slug}`, "max");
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
