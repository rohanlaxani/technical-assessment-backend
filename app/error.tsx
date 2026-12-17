"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-20 sm:px-6 lg:px-8">
      <div className="surface-card w-full px-8 py-16 text-center sm:px-12">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-700">Error</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Content could not be loaded</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
          The content service did not respond as expected. Try again, or return to the articles.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => retry()} className="button-primary">Try again</button>
          <Link href="/blog" className="button-secondary">Browse articles</Link>
        </div>
      </div>
    </div>
  );
}
