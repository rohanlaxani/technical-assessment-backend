import Link from "next/link";
import { Layers, EyeOff } from "lucide-react";

interface NavbarProps {
  isDraftMode?: boolean;
}

export function Navbar({ isDraftMode = false }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090e1a]/80 backdrop-blur-xl">
      {isDraftMode && (
        <div className="bg-amber-500/15 border-b border-amber-400/30 px-4 py-1.5 text-center text-xs font-medium text-amber-200 flex items-center justify-center gap-3">
          <span>Draft Preview Mode Active — Viewing unpublished WordPress content</span>
          <a
            href="/api/exit-preview"
            className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-amber-100 hover:bg-amber-400/30 transition"
          >
            <EyeOff className="w-3 h-3" />
            Exit Preview
          </a>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white hover:opacity-90 transition"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-slate-950 shadow-lg shadow-indigo-500/25">
            <Layers className="h-5 w-5" />
          </span>
          <span>
            Nova<span className="text-cyan-300">Stack</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium">
          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            Home
          </Link>
          <Link
            href="/blog"
            className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            Blog
          </Link>
          <Link
            href="/projects"
            className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            Case Studies
          </Link>
        </nav>
      </div>
    </header>
  );
}
