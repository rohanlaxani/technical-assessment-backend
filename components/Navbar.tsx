import Link from "next/link";
import { EyeOff } from "lucide-react";

interface NavbarProps {
  isDraftMode?: boolean;
}

export function Navbar({ isDraftMode = false }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      {isDraftMode && (
        <div className="flex items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900">
          <span>Draft Preview Mode Active — Viewing unpublished WordPress content</span>
          <a
            href="/api/exit-preview"
            className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900 hover:bg-amber-200 transition"
          >
            <EyeOff className="w-3 h-3" />
            Exit Preview
          </a>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-sm font-extrabold tracking-tight text-slate-900 transition hover:text-sky-800 sm:gap-2.5 sm:text-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#245e81] text-sm font-bold text-white shadow-md shadow-sky-900/20">b.</span>
          <span>backend-assessment</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-0 text-xs font-semibold sm:gap-2 sm:text-sm">
          <Link
            href="/"
            className="hidden rounded-xl px-3 py-2 text-slate-600 transition hover:bg-sky-50 hover:text-sky-800 sm:inline-flex"
          >
            Home
          </Link>
          <Link
            href="/blog"
            className="rounded-xl px-2 py-2 text-slate-600 transition hover:bg-sky-50 hover:text-sky-800 sm:px-3"
          >
            Blog
          </Link>
          <Link
            href="/projects"
            className="rounded-xl px-2 py-2 text-slate-600 transition hover:bg-sky-50 hover:text-sky-800 sm:px-3"
          >
            <span className="sm:hidden">Work</span><span className="hidden sm:inline">Case Studies</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
