import type { Metadata } from "next";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { getCaseStudies } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Case Studies",
  description:
    "Client engagements and production architectures powered by WordPress Custom Post Types.",
};

export default async function ProjectsPage() {
  const caseStudies = await getCaseStudies(24);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
          Selected work
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Work that speaks for itself
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          A closer look at the ideas, decisions, and outcomes behind our projects.
        </p>
      </div>

      {caseStudies.length === 0 ? (
        <div className="mt-12 rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No case studies found. Ensure WordPress is running and the{" "}
          <code className="text-teal-700">case-studies</code> endpoint is
          available.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {caseStudies.map((study) => (
            <CaseStudyCard key={study.id} study={study} />
          ))}
        </div>
      )}
    </div>
  );
}
