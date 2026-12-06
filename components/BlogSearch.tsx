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
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search articles"
          aria-label="Search blog posts"
          className="w-full rounded-md border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 transition"
        />
        {isSearching && (
          <Loader2 className="absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 animate-spin text-teal-600" />
        )}
        {!isSearching && query && (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-0.5 text-slate-500 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {query.trim().length > 0 && hasSearched && (
        <div className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg backdrop-blur-xl">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-xs text-slate-500">
              No articles matched &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {results.map((post) => (
                <li key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    onClick={() => handleQueryChange("")}
                    className="block px-4 py-3 hover:bg-slate-50 transition"
                  >
                    <p className="text-sm font-medium text-slate-900">
                      {stripHtml(post.title?.rendered)}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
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
