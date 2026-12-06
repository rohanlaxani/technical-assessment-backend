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
      <div className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            Editorial Hub ({total} Articles)
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Engineering &amp; Product Blog
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-300">
            Dynamically fetched from WordPress REST API with ISR tag caching,
            category filtering, and live debounced search.
          </p>
        </div>

        <BlogSearch />
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href="/blog"
          className="rounded-full border border-cyan-400/50 bg-cyan-500/20 px-4 py-1.5 text-xs font-semibold text-cyan-200"
        >
          All Categories
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/blog/category/${cat.slug}`}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white transition"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Posts Grid */}
      {posts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-white/10 bg-[#11192c]/80 p-12 text-center">
          <p className="text-base font-medium text-white">No articles found</p>
          <p className="mt-1 text-sm text-slate-400">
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
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
            >
              ← Previous
            </Link>
          )}
          <span className="text-xs font-medium text-slate-400">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages && (
            <Link
              href={`/blog?page=${currentPage + 1}`}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
