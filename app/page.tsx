import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, FolderOpen } from "lucide-react";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { PostCard } from "@/components/PostCard";
import { getCaseStudies, getFeaturedMedia, getPosts } from "@/lib/wordpress";
import { stripHtml } from "@/lib/sanitize";

export default async function HomePage() {
  const [{ items: latestPosts, total: articleCount }, caseStudies] = await Promise.all([
    getPosts({ perPage: 3 }),
    getCaseStudies(3),
  ]);
  const featuredPost = latestPosts[0];
  const featuredMedia = featuredPost ? getFeaturedMedia(featuredPost) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="surface-card hero-surface relative grid gap-10 overflow-hidden px-7 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="pointer-events-none absolute -right-16 -top-20 h-80 w-80 rounded-full bg-sky-100/80 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-sky-800 shadow-sm"><span className="h-2 w-2 rounded-full bg-sky-500" /> The journal and the work</p>
          <h1 className="mt-7 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-[-0.055em] text-slate-900 sm:text-6xl">
            Ideas that move<br /><span className="text-[#3a7799]">the web forward.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            Explore practical writing on design and engineering, plus a closer look at the projects behind the thinking.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/blog" className="button-primary">
              Read the blog <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/projects" className="button-secondary">
              Explore our work
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4 border-t border-sky-200/70 pt-6 text-sm font-semibold text-slate-600">
            <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-sky-700" /> {articleCount} articles</span>
            <span className="inline-flex items-center gap-2"><FolderOpen className="h-4 w-4 text-sky-700" /> {caseStudies.length} case studies</span>
          </div>
        </div>
        {featuredPost && (
          <Link href={`/blog/${featuredPost.slug}`} className="interactive-card surface-card group relative block overflow-hidden">
            <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
              {featuredMedia ? (
                <Image src={featuredMedia.source_url} alt={featuredMedia.alt_text || stripHtml(featuredPost.title?.rendered)} fill priority sizes="(max-width: 1024px) 100vw, 420px" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
              ) : <div className="h-full w-full bg-gradient-to-br from-sky-100 to-slate-200" />}
              <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-sky-900 shadow-sm">Featured story</span>
            </div>
            <div className="p-6 sm:p-7">
              <h2 className="text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-2xl">{stripHtml(featuredPost.title?.rendered)}</h2>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{stripHtml(featuredPost.excerpt?.rendered)}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-sky-800">Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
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
