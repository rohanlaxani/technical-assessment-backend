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
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-cyan-300 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Blog
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          {post.status === "draft" && (
            <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-200">
              Unpublished Draft
            </span>
          )}
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/blog/category/${cat.slug}`}
              className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/30 transition"
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-6 border-y border-white/10 py-4 text-sm text-slate-300">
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
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-200">
                <User className="h-5 w-5" />
              </span>
            )}
            <div>
              <p className="font-semibold text-white">
                {author?.name || "Editorial Team"}
              </p>
              {author?.description && (
                <p className="text-xs text-slate-400">{author.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 sm:ml-auto">
            <Calendar className="h-4 w-4 text-cyan-400" />
            <time dateTime={post.date}>{formattedDate}</time>
          </div>
        </div>
      </header>

      {media && (
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">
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

      <div className="mt-10 rounded-2xl border border-white/10 bg-[#11192c]/60 p-6 sm:p-10">
        <SanitizedHtml html={post.content?.rendered} />
      </div>
    </article>
  );
}
