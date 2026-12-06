import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { PostCard } from "@/components/PostCard";
import { getCaseStudies, getPosts } from "@/lib/wordpress";
import { stripHtml } from "@/lib/sanitize";

export default async function HomePage() {
  const [{ items: latestPosts }, caseStudies] = await Promise.all([
    getPosts({ perPage: 3 }),
    getCaseStudies(3),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="surface-card hero-surface relative grid gap-10 overflow-hidden px-7 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-sky-100/70 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="inline-flex rounded-full border border-sky-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-800 shadow-sm">Ideas, engineering, and work</p>
          <h1 className="mt-7 max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-[-0.045em] text-slate-900 sm:text-6xl">
            Better stories.<br /><span className="text-[#3a7799]">Better digital work.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            Thoughtful articles and selected projects from a team working across content, design, and engineering.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/blog" className="button-primary">
              Read the blog <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/projects" className="button-secondary">
              Explore our work
            </Link>
          </div>
        </div>
        {latestPosts[0] && (
          <Link href={`/blog/${latestPosts[0].slug}`} className="interactive-card surface-card relative flex min-h-64 flex-col justify-between p-7 sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Featured article</p>
              <h2 className="mt-5 text-2xl font-bold leading-snug tracking-tight text-slate-900">{stripHtml(latestPosts[0].title?.rendered)}</h2>
              <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-600">{stripHtml(latestPosts[0].excerpt?.rendered)}</p>
            </div>
            <span className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-sky-800">Read article <ArrowRight className="h-4 w-4" /></span>
          </Link>
        )}
      </section>

      {/* Latest Blog Posts */}
      <section className="mt-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
              Journal
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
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
      <section className="mt-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
              Portfolio
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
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
