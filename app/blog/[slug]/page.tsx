import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock3, User } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { ArticleViews } from "@/components/ArticleViews";
import { SanitizedHtml } from "@/components/SanitizedHtml";
import { stripHtml } from "@/lib/sanitize";
import { buildWordPressMetadata } from "@/lib/seo";
import {
  getAllPostSlugs,
  getFeaturedMedia,
  getPostAuthor,
  getPostBySlug,
  getPostCategories,
  getPosts,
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
  const readingMinutes = Math.max(1, Math.ceil(stripHtml(post.content?.rendered).split(/\s+/).length / 220));
  const { items: morePosts } = await getPosts({ perPage: 4, categoryId: categories[0]?.id });
  const relatedPosts = morePosts.filter((item) => item.slug !== post.slug).slice(0, 2);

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

        <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-[-0.04em] text-slate-900 sm:text-5xl lg:text-6xl">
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
            <span className="mx-1 text-slate-300">/</span>
            <Clock3 className="h-4 w-4 text-teal-600" />
            <span>{readingMinutes} min read</span>
            {!isDraft && <><span className="mx-1 text-slate-300">/</span><ArticleViews postId={post.id} /></>}
          </div>
        </div>
      </header>

      {media && (
        <div className="surface-card relative mt-8 aspect-[16/9] w-full overflow-hidden">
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

      <div className="surface-card mt-10 p-7 sm:p-12">
        <SanitizedHtml html={post.content?.rendered} />
      </div>
      {relatedPosts.length > 0 && (
        <section className="mt-16" aria-labelledby="more-articles-title">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Keep exploring</p>
              <h2 id="more-articles-title" className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">More from the journal</h2>
            </div>
            <Link href="/blog" className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-sky-800 hover:text-sky-950">All articles <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {relatedPosts.map((item) => <PostCard key={item.id} post={item} />)}
          </div>
        </section>
      )}
    </article>
  );
}
