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
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Case Studies
      </Link>

      <header className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
          Case Study
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          {title}
        </h1>

        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Building2 className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Client
              </p>
              <p className="text-sm font-semibold text-slate-900">
                {fields.client_name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarCheck2 className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Completion Year
              </p>
              <p className="text-sm font-semibold text-slate-900">
                {fields.completion_year ?? "Ongoing"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ExternalLink className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Live Project
              </p>
              {fields.project_url ? (
                <a
                  href={fields.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  Visit Website →
                </a>
              ) : (
                <p className="text-sm text-slate-500">Private Deployment</p>
              )}
            </div>
          </div>
        </div>
      </header>

      {media && (
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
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

      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
        <SanitizedHtml html={study.content?.rendered} />
      </div>
    </article>
  );
}
