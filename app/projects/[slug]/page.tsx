import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, CalendarCheck2, ExternalLink } from "lucide-react";
import { SanitizedHtml } from "@/components/SanitizedHtml";
import { stripHtml } from "@/lib/sanitize";
import { buildWordPressMetadata } from "@/lib/seo";
import {
  getAllCaseStudySlugs,
  getCaseStudyBySlug,
  getCaseStudyFields,
  getFeaturedMedia,
} from "@/lib/wordpress";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllCaseStudySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudyBySlug(slug);
  if (!study) {
    return { title: "Case Study Not Found" };
  }
  return buildWordPressMetadata(study, `/projects/${study.slug}`);
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const study = await getCaseStudyBySlug(slug, { isDraft });

  if (!study) {
    notFound();
  }

  const media = getFeaturedMedia(study);
  const fields = getCaseStudyFields(study);
  const title = stripHtml(study.title?.rendered);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-cyan-300 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Case Studies
      </Link>

      <header className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
          Case Study
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>

        <div className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-[#11192c]/80 p-5 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Building2 className="h-5 w-5 text-cyan-400" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Client
              </p>
              <p className="text-sm font-semibold text-white">
                {fields.client_name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarCheck2 className="h-5 w-5 text-indigo-400" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Completion Year
              </p>
              <p className="text-sm font-semibold text-white">
                {fields.completion_year ?? "Ongoing"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ExternalLink className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Live Project
              </p>
              {fields.project_url ? (
                <a
                  href={fields.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-cyan-300 hover:underline"
                >
                  Visit Website →
                </a>
              ) : (
                <p className="text-sm text-slate-400">Private Deployment</p>
              )}
            </div>
          </div>
        </div>
      </header>

      {media && (
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">
          <Image
            src={media.source_url}
            alt={media.alt_text || title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-10 rounded-2xl border border-white/10 bg-[#11192c]/60 p-6 sm:p-10">
        <SanitizedHtml html={study.content?.rendered} />
      </div>
    </article>
  );
}
