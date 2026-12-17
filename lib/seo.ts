import type { Metadata } from "next";
import { stripHtml } from "./text";
import type { WPCaseStudy, WPPost } from "./types";
import { getFeaturedMedia } from "./wordpress";

const SITE_NAME = "backend-assessment";
const configuredSiteUrl = process.env.SITE_URL;
// On Vercel, fall back to the production domain Vercel provides when SITE_URL is unset or local.
const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL = (
  process.env.VERCEL_ENV === "production" &&
  vercelProductionUrl &&
  (!configuredSiteUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(configuredSiteUrl))
    ? `https://${vercelProductionUrl}`
    : configuredSiteUrl || "http://localhost:3000"
).replace(/\/+$/, "");

/**
 * Maps Yoast SEO (`yoast_head_json`) or native WordPress post fields
 * into a Next.js Metadata object with OpenGraph and canonical URLs.
 */
export function buildWordPressMetadata(
  item: WPPost | WPCaseStudy,
  pathname: string
): Metadata {
  const yoast = item.yoast_head_json;
  const fallbackTitle = stripHtml(item.title?.rendered) || SITE_NAME;
  const fallbackDescription =
    stripHtml(item.excerpt?.rendered) ||
    "Insights and engineering case studies powered by Headless WordPress and Next.js.";

  const title = yoast?.title || fallbackTitle;
  const description = yoast?.description || fallbackDescription;
  const canonical = yoast?.canonical || `${SITE_URL}${pathname}`;

  const featuredMedia = getFeaturedMedia(item);
  const ogImageUrl =
    yoast?.og_image?.[0]?.url || featuredMedia?.source_url || undefined;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: yoast?.og_title || title,
      description: yoast?.og_description || description,
      url: canonical,
      siteName: yoast?.og_site_name || SITE_NAME,
      type: item.type === "post" ? "article" : "website",
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                width: yoast?.og_image?.[0]?.width || featuredMedia?.media_details?.width || 1200,
                height: yoast?.og_image?.[0]?.height || featuredMedia?.media_details?.height || 630,
                alt: featuredMedia?.alt_text || title,
              },
            ],
          }
        : {}),
    },
  };
}
