import content from "@/wordpress/content-export.json";
import type { PaginatedResponse, WPCaseStudy, WPCategory, WPPost } from "./types";

// Bundled sample content keeps the local demo usable while its API process is down.
// Only localhost configuration may use it; a configured public CMS never does.
export function canUseBundledDemo(): boolean {
  if (!process.env.WORDPRESS_API_URL) return true;
  try {
    const url = new URL(process.env.WORDPRESS_API_URL ?? "");
    return url.hostname === "localhost" || url.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

const categories: WPCategory[] = content.categories.map((category) => ({
  ...category,
  taxonomy: "category",
  link: `/blog/category/${category.slug}`,
}));

function mediaFor(item: { id: number; featuredImage: { url: string; alt: string; width: number; height: number } | null }) {
  if (!item.featuredImage) return undefined;
  return {
    id: item.id * 10,
    source_url: item.featuredImage.url,
    alt_text: item.featuredImage.alt,
    media_details: { width: item.featuredImage.width, height: item.featuredImage.height },
  };
}

const posts: WPPost[] = content.posts.filter((post) => post.status === "publish").map((post) => {
  const media = mediaFor(post);
  const author = content.authors.find((candidate) => candidate.id === post.authorId);
  return {
    id: post.id,
    date: post.date,
    slug: post.slug,
    status: "publish",
    type: "post",
    link: `/blog/${post.slug}`,
    title: { rendered: post.title },
    content: { rendered: post.content },
    excerpt: { rendered: `<p>${post.excerpt}</p>` },
    author: post.authorId,
    featured_media: media?.id ?? 0,
    categories: post.categoryIds,
    _embedded: {
      author: author ? [author] : [],
      "wp:featuredmedia": media ? [media] : [],
      "wp:term": [categories.filter((category) => post.categoryIds.includes(category.id))],
    },
  };
});

const caseStudies: WPCaseStudy[] = content.case_studies.map((study) => {
  const media = mediaFor(study);
  return {
    id: study.id,
    date: study.date,
    slug: study.slug,
    status: "publish",
    type: "case_study",
    link: `/projects/${study.slug}`,
    title: { rendered: study.title },
    content: { rendered: study.content },
    excerpt: { rendered: `<p>${study.excerpt}</p>` },
    featured_media: media?.id ?? 0,
    acf: study.acf,
    meta: study.acf,
    _embedded: { "wp:featuredmedia": media ? [media] : [] },
  };
});

export function demoPosts(options: { page: number; perPage: number; categoryId?: number; search?: string }): PaginatedResponse<WPPost> {
  const needle = options.search?.toLowerCase();
  const matching = posts.filter((post) =>
    (!options.categoryId || post.categories.includes(options.categoryId)) &&
    (!needle || `${post.title.rendered} ${post.excerpt.rendered} ${post.content.rendered}`.toLowerCase().includes(needle))
  );
  const offset = (options.page - 1) * options.perPage;
  return {
    items: matching.slice(offset, offset + options.perPage),
    total: matching.length,
    totalPages: Math.max(1, Math.ceil(matching.length / options.perPage)),
    page: options.page,
    perPage: options.perPage,
  };
}

export const demoPostBySlug = (slug: string) => posts.find((post) => post.slug === slug) ?? null;
export const demoPostSlugs = () => posts.map((post) => post.slug);
export const demoCategories = () => categories.filter((category) => category.slug !== "uncategorized");
export const demoCategoryBySlug = (slug: string) => demoCategories().find((category) => category.slug === slug) ?? null;
export const demoCaseStudies = (perPage: number) => caseStudies.slice(0, perPage);
export const demoCaseStudyBySlug = (slug: string) => caseStudies.find((study) => study.slug === slug) ?? null;
export const demoCaseStudySlugs = () => caseStudies.map((study) => study.slug);
