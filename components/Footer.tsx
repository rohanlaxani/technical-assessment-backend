import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#060a14]/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-white">
            NovaStack Headless CMS
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Powered by Next.js App Router, ISR Tag Revalidation &amp; WordPress REST API.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
          <Link href="/blog" className="hover:text-cyan-300 transition">
            All Articles
          </Link>
          <Link href="/projects" className="hover:text-cyan-300 transition">
            Case Studies
          </Link>
          <Link
            href="/blog/category/engineering"
            className="hover:text-cyan-300 transition"
          >
            Engineering
          </Link>
          <Link
            href="/blog/category/design-systems"
            className="hover:text-cyan-300 transition"
          >
            Design Systems
          </Link>
        </div>
      </div>
    </footer>
  );
}
