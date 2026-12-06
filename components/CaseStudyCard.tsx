import Image from "next/image";
import Link from "next/link";
import { Building2, CalendarCheck2, ExternalLink, Briefcase } from "lucide-react";
import { stripHtml } from "@/lib/sanitize";
import type { WPCaseStudy } from "@/lib/types";
import { getCaseStudyFields, getFeaturedMedia } from "@/lib/wordpress";

interface CaseStudyCardProps {
  study: WPCaseStudy;
}

export function CaseStudyCard({ study }: CaseStudyCardProps) {
  const media = getFeaturedMedia(study);
  const fields = getCaseStudyFields(study);
  const title = stripHtml(study.title?.rendered);
  const excerpt = stripHtml(study.excerpt?.rendered);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11192c]/85 shadow-xl shadow-black/25 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-[#151f36]">
      <Link
        href={`/projects/${study.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950"
      >
        {media ? (
          <Image
            src={media.source_url}
            alt={media.alt_text || title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
            <Briefcase className="h-10 w-10 text-cyan-400/70" />
            <span className="text-xs font-medium uppercase tracking-wider">
              Case Study
            </span>
          </div>
        )}
        {fields.completion_year && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/75 px-2.5 py-1 text-xs font-semibold text-cyan-200 backdrop-blur-md">
            <CalendarCheck2 className="h-3.5 w-3.5 text-cyan-400" />
            {fields.completion_year}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-cyan-300">
          <Building2 className="h-3.5 w-3.5" />
          <span>{fields.client_name}</span>
        </div>

        <Link href={`/projects/${study.slug}`}>
          <h3 className="text-xl font-semibold leading-snug text-white group-hover:text-cyan-300 transition">
            {title}
          </h3>
        </Link>

        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-300/90">
          {excerpt}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
          <Link
            href={`/projects/${study.slug}`}
            className="font-semibold text-indigo-300 hover:text-indigo-200 transition"
          >
            Read Case Study →
          </Link>

          {fields.project_url && (
            <a
              href={fields.project_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-400 hover:text-cyan-300 transition"
            >
              Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
