import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { SanitizedHtml } from "@/components/SanitizedHtml";
import { stripHtml } from "@/lib/sanitize";
import { buildWordPressMetadata } from "@/lib/seo";
import {
  getAllPostSlugs,
  getFeaturedMedia,
  getPostAuthor,
  getPostBySlug,
  getPostCategories,
} from "@/lib/wordpress";

interface SinglePostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: SinglePostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  return buildWordPressMetadata(post, `/blog/${post.slug}`);
}

export default async function SinglePostPage({ params }: SinglePostPageProps) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const post = await getPostBySlug(slug, { isDraft });

  if (!post) {
    notFound();
  }

  const media = getFeaturedMedia(post);
  const author = getPostAuthor(post);
  const categories = getPostCategories(post);
  const title = stripHtml(post.title?.rendered);

  const formattedDate = new Date(post.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Blog
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          {post.status === "draft" && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              Unpublished Draft
            </span>
          )}
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/blog/category/${cat.slug}`}
              className="rounded-full border border-teal-300 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition"
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          {title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-6 border-y border-slate-200 py-4 text-sm text-slate-600">
          <div className="flex items-center gap-3">
            {author?.avatar_urls?.["96"] ? (
              <Image
                src={author.avatar_urls["96"]}
                alt={author.name}
                width={40}
                height={40}
                className="rounded-full object-cover ring-2 ring-indigo-400/30"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-800">
                <User className="h-5 w-5" />
              </span>
            )}
            <div>
              <p className="font-semibold text-slate-900">
                {author?.name || "Editorial Team"}
              </p>
              {author?.description && (
                <p className="text-xs text-slate-500">{author.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 sm:ml-auto">
            <Calendar className="h-4 w-4 text-teal-600" />
            <time dateTime={post.date}>{formattedDate}</time>
          </div>
        </div>
      </header>

      {media && (
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
          <Image
            src={media.source_url}
            alt={media.alt_text || title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
        <SanitizedHtml html={post.content?.rendered} />
      </div>
    </article>
  );
}
