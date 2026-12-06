import Link from "next/link";
import { EyeOff } from "lucide-react";

interface NavbarProps {
  isDraftMode?: boolean;
}

export function Navbar({ isDraftMode = false }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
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
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 hover:opacity-90 transition"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-800 text-sm font-bold text-white">N</span>
          <span>NovaStack</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-0 text-sm font-medium sm:gap-2">
          <Link
            href="/"
            className="hidden rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition sm:inline-flex"
          >
            Home
          </Link>
          <Link
            href="/blog"
            className="rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition sm:px-3"
          >
            Blog
          </Link>
          <Link
            href="/projects"
            className="rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition sm:px-3"
          >
            <span className="sm:hidden">Work</span><span className="hidden sm:inline">Case Studies</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
