import type { Metadata } from "next";
import Link from "next/link";
import { BlogSearch } from "@/components/BlogSearch";
import { PostCard } from "@/components/PostCard";
import { getCategories, getPosts } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Engineering deep dives, design system architecture, and headless CMS guides fetched from WordPress.",
};

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedParams = await searchParams;
  const currentPage = Math.max(1, Number(resolvedParams.page) || 1);

  const [postsData, categories] = await Promise.all([
    getPosts({ page: currentPage, perPage: 6 }),
    getCategories(),
  ]);

  const { items: posts, totalPages, total } = postsData;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
            Journal / {total} articles
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.04em] text-slate-900 sm:text-5xl">
            Notes from the studio
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
            Practical perspectives on engineering, design, and digital products.
          </p>
        </div>

        <BlogSearch />
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href="/blog"
          className="rounded-full border border-sky-200 bg-sky-100 px-4 py-2 text-xs font-bold text-sky-900 shadow-sm"
        >
          All Categories
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/blog/category/${cat.slug}`}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Posts Grid */}
      {posts.length === 0 ? (
        <div className="surface-card mt-12 p-12 text-center">
          <p className="text-base font-medium text-slate-900">No articles found</p>
          <p className="mt-1 text-sm text-slate-500">
            Verify that your WordPress backend is running and reachable.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-3">
          {currentPage > 1 && (
            <Link
              href={`/blog?page=${currentPage - 1}`}
              className="button-secondary"
            >
              ← Previous
            </Link>
          )}
          <span className="text-xs font-medium text-slate-500">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages && (
            <Link
              href={`/blog?page=${currentPage + 1}`}
              className="button-secondary"
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
