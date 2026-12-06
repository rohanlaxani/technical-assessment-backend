export default function BlogLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-8 w-48 rounded-lg bg-slate-100" />
      <div className="mt-3 h-4 w-96 max-w-full rounded-lg bg-slate-50" />

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="aspect-[16/10] w-full bg-slate-50" />
            <div className="p-6 space-y-3">
              <div className="h-4 w-24 rounded-full bg-teal-50" />
              <div className="h-6 w-full rounded-lg bg-slate-100" />
              <div className="h-4 w-5/6 rounded-lg bg-slate-50" />
              <div className="h-4 w-2/3 rounded-lg bg-slate-50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
