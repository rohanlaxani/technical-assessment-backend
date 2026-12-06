import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Zap, Layers } from "lucide-react";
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
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#131c33] via-[#0f172a] to-[#0b1324] px-6 py-16 shadow-2xl sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-cyan-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            Headless WordPress + Next.js App Router
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Editorial freedom meets{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              edge-cached speed
            </span>
            .
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            NovaStack pairs a structured WordPress REST CMS with React Server
            Components, Incremental Static Regeneration, on-demand webhook
            revalidation, and zero-trust HTML sanitization.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-indigo-500/25 hover:brightness-110 transition"
            >
              Explore Blog
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              View Case Studies
            </Link>
          </div>
        </div>

        <div className="relative mt-12 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <Zap className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
            <div>
              <h2 className="text-sm font-semibold text-white">On-Demand ISR</h2>
              <p className="mt-1 text-xs text-slate-400">
                Tag-based caching invalidated in milliseconds via `/api/revalidate`.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 h-5 w-5 shrink-0 text-indigo-300" />
            <div>
              <h2 className="text-sm font-semibold text-white">Custom Post Types</h2>
              <p className="mt-1 text-xs text-slate-400">
                Case Studies CPT with typed `client_name`, `project_url`, and year.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
            <div>
              <h2 className="text-sm font-semibold text-white">XSS-Safe Rendering</h2>
              <p className="mt-1 text-xs text-slate-400">
                All CMS markup sanitized with `isomorphic-dompurify` before render.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Blog Posts */}
      <section className="mt-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
              From WordPress REST API
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Latest Engineering &amp; Design Articles
            </h2>
          </div>
          <Link
            href="/blog"
            className="text-sm font-semibold text-indigo-300 hover:text-indigo-200 transition"
          >
            All articles →
          </Link>
        </div>

        {latestPosts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#11192c]/70 p-8 text-center text-sm text-slate-400">
            No posts found. Ensure your WordPress API is running at{" "}
            <code className="text-cyan-300">WORDPRESS_API_URL</code>.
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
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Custom Post Type: case_study
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Featured Case Studies
            </h2>
          </div>
          <Link
            href="/projects"
            className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition"
          >
            All case studies →
          </Link>
        </div>

        {caseStudies.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#11192c]/70 p-8 text-center text-sm text-slate-400">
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
