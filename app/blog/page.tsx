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
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Notes from the studio
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600">
            Practical perspectives on engineering, design, and digital products.
          </p>
        </div>

        <BlogSearch />
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href="/blog"
          className="rounded-full border border-teal-300 bg-teal-50 px-4 py-1.5 text-xs font-semibold text-teal-800"
        >
          All Categories
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/blog/category/${cat.slug}`}
            className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-medium text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-slate-900 transition"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Posts Grid */}
      {posts.length === 0 ? (
        <div className="mt-12 rounded-xl border border-slate-200 bg-white p-12 text-center">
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
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 transition"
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
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 transition"
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
