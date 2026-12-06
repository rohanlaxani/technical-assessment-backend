import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { PostCard } from "@/components/PostCard";
import { getCaseStudies, getPosts } from "@/lib/wordpress";

export default async function HomePage() {
  const [{ items: latestPosts }, caseStudies] = await Promise.all([
    getPosts({ perPage: 3 }),
    getCaseStudies(3),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="border-b border-slate-200 pb-14 pt-8 sm:pb-20 sm:pt-14">
        <div className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">Ideas, engineering, and work</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight text-slate-900 sm:text-6xl">
            A better way to publish and build for the web.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Thoughtful articles and selected projects from a team working across content, design, and engineering.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/blog" className="inline-flex items-center gap-2 rounded-md bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-900">
              Read the blog <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/projects" className="inline-flex items-center rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50">
              Explore our work
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Blog Posts */}
      <section className="mt-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
              Journal
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Recent articles
            </h2>
          </div>
          <Link
            href="/blog"
            className="text-sm font-semibold text-teal-700 hover:text-teal-800 transition"
          >
            All articles →
          </Link>
        </div>

        {latestPosts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No posts found. Ensure your WordPress API is running at{" "}
            <code className="text-teal-700">WORDPRESS_API_URL</code>.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>

      {/* Featured Case Studies */}
      <section className="mt-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
              Portfolio
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Selected work
            </h2>
          </div>
          <Link
            href="/projects"
            className="text-sm font-semibold text-teal-700 hover:text-teal-800 transition"
          >
            All case studies →
          </Link>
        </div>

        {caseStudies.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No case studies found from WordPress.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {caseStudies.map((study) => (
              <CaseStudyCard key={study.id} study={study} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
