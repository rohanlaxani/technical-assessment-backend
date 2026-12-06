import Image from "next/image";
import Link from "next/link";
import { Calendar, ArrowUpRight, FileText } from "lucide-react";
import { stripHtml } from "@/lib/sanitize";
import type { WPPost } from "@/lib/types";
import {
  getFeaturedMedia,
  getPostAuthor,
  getPostCategories,
} from "@/lib/wordpress";

interface PostCardProps {
  post: WPPost;
}

export function PostCard({ post }: PostCardProps) {
  const media = getFeaturedMedia(post);
  const author = getPostAuthor(post);
  const categories = getPostCategories(post);
  const title = stripHtml(post.title?.rendered);
  const excerpt = stripHtml(post.excerpt?.rendered);

  const formattedDate = new Date(post.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="surface-card interactive-card group flex flex-col overflow-hidden">
      <Link
        href={`/blog/${post.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100"
      >
        {media ? (
          <Image
            src={media.source_url}
            alt={media.alt_text || title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-500">
            <FileText className="h-10 w-10 text-teal-600/70" />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Editorial Article
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/blog/category/${cat.slug}`}
              className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800 transition hover:bg-sky-100"
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <Link href={`/blog/${post.slug}`} className="group/title">
          <h3 className="text-lg font-extrabold leading-snug tracking-tight text-slate-900 transition group-hover/title:text-sky-800 sm:text-xl">
            {title}
          </h3>
        </Link>

        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-slate-600">
          {excerpt}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            {author?.avatar_urls?.["96"] ? (
              <Image
                src={author.avatar_urls["96"]}
                alt={author.name}
                width={26}
                height={26}
                className="rounded-full object-cover ring-1 ring-white/20"
              />
            ) : (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-100 text-[11px] font-bold text-teal-800">
                {(author?.name || "A").charAt(0)}
              </span>
            )}
            <span className="font-medium text-slate-700">
              {author?.name || "Editorial Team"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-teal-600" />
            <time dateTime={post.date}>{formattedDate}</time>
            <ArrowUpRight className="ml-1 h-4 w-4 text-sky-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </div>
    </article>
  );
}
