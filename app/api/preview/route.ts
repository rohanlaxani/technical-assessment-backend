import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getCaseStudyBySlug, getPostBySlug } from "@/lib/wordpress";

function isValidSecret(provided: string | null, expected: string | undefined): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Enables Next.js Draft Mode for WordPress editors to preview unpublished drafts.
 * Example: /api/preview?secret=...&slug=upcoming-edge-personalization-guide&type=post
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const secret = searchParams.get("secret");
  const slug = searchParams.get("slug");
  const type = searchParams.get("type") || "post";

  if (!isValidSecret(secret, process.env.PREVIEW_SECRET)) {
    return NextResponse.json(
      { error: "Invalid preview secret." },
      { status: 401 }
    );
  }

  if (type !== "post" && type !== "case_study") {
    return NextResponse.json(
      { error: "`type` must be `post` or `case_study`." },
      { status: 400 }
    );
  }

  if (!slug) {
    return NextResponse.json(
      { error: "Missing required `slug` query parameter." },
      { status: 400 }
    );
  }

  const targetItem =
    type === "case_study"
      ? await getCaseStudyBySlug(slug, { isDraft: true })
      : await getPostBySlug(slug, { isDraft: true });

  if (!targetItem) {
    return NextResponse.json(
      { error: `No draft or published ${type} found for slug "${slug}".` },
      { status: 404 }
    );
  }

  const draft = await draftMode();
  draft.enable();

  const destination =
    type === "case_study"
      ? `/projects/${targetItem.slug}`
      : `/blog/${targetItem.slug}`;

  redirect(destination);
}
