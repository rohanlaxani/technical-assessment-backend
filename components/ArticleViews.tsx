"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

export function ArticleViews({ postId }: { postId: number }) {
  const [views, setViews] = useState<{ count: number; demo: boolean } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: postId }),
      signal: controller.signal,
    })
      .then((response) => response.ok ? response.json() : null)
      .then((data: { count?: number; demo?: boolean } | null) => {
        if (data && Number.isSafeInteger(data.count)) {
          setViews({ count: data.count!, demo: Boolean(data.demo) });
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [postId]);

  if (!views) return null;
  return (
    <span className="inline-flex items-center gap-1.5" title={views.demo ? "Demo session count; resets when the server restarts" : "Unique views counted by WordPress"}>
      <Eye className="h-4 w-4 text-teal-600" />
      {views.count.toLocaleString()} {views.demo ? "demo views" : "views"}
    </span>
  );
}
