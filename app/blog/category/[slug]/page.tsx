import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import {
  getCategories,
  getCategoryBySlug,
  getPosts,
} from "@/lib/wordpress";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category Not Found" };
  }
  return {
    title: `${category.name} Articles`,
    description:
      category.description || `Browse all articles in ${category.name}.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, allCategories] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
  ]);

  if (!category) {
    notFound();
  }

  const { items: posts } = await getPosts({
    categoryId: category.id,
    perPage: 12,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        All Blog Articles
      </Link>

      <div className="mt-5 border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
          Category Archive
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            {category.description}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href="/blog"
            className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
          >
            All Categories
          </Link>
          {allCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/blog/category/${cat.slug}`}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                cat.slug === slug
                  ? "border-teal-300 bg-teal-50 text-teal-800 font-semibold"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No published posts in this category yet.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
