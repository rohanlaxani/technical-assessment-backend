import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-20 sm:px-6 lg:px-8">
      <div className="surface-card w-full px-8 py-16 text-center sm:px-12">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-700">404</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">The page may have moved, or the article is not available yet.</p>
        <Link href="/blog" className="button-primary mt-8">Browse articles</Link>
      </div>
    </div>
  );
}
