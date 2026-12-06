"use client";

import { useEffect, useState } from "react";
import { Search, X, Loader2 } from "lucide-react";
import Link from "next/link";
import type { WPPost } from "@/lib/types";
import { stripHtml } from "@/lib/sanitize";

export function BlogSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<WPPost[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleQueryChange = (nextValue: string) => {
    setQuery(nextValue);
    if (!nextValue.trim()) {
      setResults([]);
      setHasSearched(false);
      setIsSearching(false);
    } else {
      setIsSearching(true);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as { items: WPPost[] };
          setResults(data.items ?? []);
        } else {
          setResults([]);
        }
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
        setHasSearched(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search articles via WordPress API..."
          aria-label="Search blog posts"
          className="w-full rounded-xl border border-white/15 bg-[#11192c]/90 py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition"
        />
        {isSearching && (
          <Loader2 className="absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 animate-spin text-cyan-400" />
        )}
        {!isSearching && query && (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {query.trim().length > 0 && hasSearched && (
        <div className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-white/15 bg-[#0f172a]/95 shadow-2xl backdrop-blur-xl">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-xs text-slate-400">
              No articles matched &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {results.map((post) => (
                <li key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    onClick={() => handleQueryChange("")}
                    className="block px-4 py-3 hover:bg-white/5 transition"
                  >
                    <p className="text-sm font-medium text-white">
                      {stripHtml(post.title?.rendered)}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                      {stripHtml(post.excerpt?.rendered)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
