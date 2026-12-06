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
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
          WordPress Custom Post Type (`case_study`)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Client Case Studies
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Each project is modeled in WordPress with custom fields (
          <code className="text-cyan-300">client_name</code>,{" "}
          <code className="text-cyan-300">project_url</code>, and{" "}
          <code className="text-cyan-300">completion_year</code>) exposed via the
          REST API.
        </p>
      </div>

      {caseStudies.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-white/10 bg-[#11192c]/80 p-12 text-center text-sm text-slate-400">
          No case studies found. Ensure WordPress is running and the{" "}
          <code className="text-cyan-300">case-studies</code> endpoint is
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
