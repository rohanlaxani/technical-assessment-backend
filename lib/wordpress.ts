import type {
  PaginatedResponse,
  WPAuthor,
  WPCaseStudy,
  WPCaseStudyFields,
  WPCategory,
  WPMedia,
  WPPost,
} from "./types";
import {
  demoPosts, demoPostBySlug, demoPostSlugs, demoCategories,
  demoCategoryBySlug, demoCaseStudies, demoCaseStudyBySlug,
  demoCaseStudySlugs, canUseBundledDemo,
} from "./demo-content";

const DEFAULT_REVALIDATE_SECONDS = 60;

function getApiBaseUrl(): string {
  const url = process.env.WORDPRESS_API_URL;
  if (!url) {
    throw new Error(
      "WORDPRESS_API_URL environment variable is not set. Check .env.local or .env.example."
    );
  }
  return url.replace(/\/+$/, "");
}

function getAuthHeaders(): Record<string, string> {
  const user = process.env.WORDPRESS_AUTH_USER;
  const appPassword = process.env.WORDPRESS_APP_PASSWORD;
  if (user && appPassword) {
    const encoded = Buffer.from(`${user}:${appPassword}`).toString("base64");
    return { Authorization: `Basic ${encoded}` };
  }
  const jwt = process.env.WORDPRESS_AUTH_TOKEN;
  if (jwt) {
    return { Authorization: `Bearer ${jwt}` };
  }
  return {};
}

interface FetchOptions {
  tags?: string[];
  revalidate?: number | false;
  isDraft?: boolean;
}

async function wpFetch<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {},
  options: FetchOptions = {}
): Promise<{ data: T; headers: Headers }> {
  const baseUrl = getApiBaseUrl();
  const url = new URL(`${baseUrl}${endpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const isDraft = options.isDraft ?? false;
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(isDraft ? getAuthHeaders() : {}),
  };

  const fetchConfig: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } =
    isDraft
      ? {
          headers,
          cache: "no-store",
        }
      : {
          headers,
          next: {
            revalidate: options.revalidate ?? DEFAULT_REVALIDATE_SECONDS,
            tags: options.tags ?? ["wordpress"],
          },
        };

  const res = await fetch(url.toString(), fetchConfig);

  if (!res.ok) {
    throw new Error(`WordPress API error (${res.status} ${res.statusText}) for ${endpoint}`);
  }

  const data = (await res.json()) as T;
  return { data, headers: res.headers };
}

/**
 * Safe helper to extract embedded Featured Media from a Post or Case Study.
 */
export function getFeaturedMedia(item: WPPost | WPCaseStudy): WPMedia | null {
  const media = item._embedded?.["wp:featuredmedia"]?.[0];
  if (!media || !media.source_url) return null;
  return media;
}

/**
 * Safe helper to extract embedded Author from a Post.
 */
export function getPostAuthor(post: WPPost): WPAuthor | null {
  return post._embedded?.author?.[0] ?? null;
}

/**
 * Safe helper to extract embedded Categories from a Post.
 */
export function getPostCategories(post: WPPost): WPCategory[] {
  const terms = post._embedded?.["wp:term"]?.[0];
  if (!Array.isArray(terms)) return [];
  return terms.filter((t) => t.taxonomy === "category");
}

/**
 * Normalizes custom fields whether exposed via ACF (`acf`) or native WordPress `meta`.
 */
export function getCaseStudyFields(study: WPCaseStudy): WPCaseStudyFields {
  return {
    client_name: study.acf?.client_name || study.meta?.client_name || "Confidential Client",
    project_url: study.acf?.project_url || study.meta?.project_url || "",
    completion_year:
      study.acf?.completion_year ?? study.meta?.completion_year ?? null,
  };
}

/**
 * Fetch paginated blog posts with embedded media, author, and categories.
 */
export async function getPosts(options?: {
  page?: number;
  perPage?: number;
  categoryId?: number;
  search?: string;
}): Promise<PaginatedResponse<WPPost>> {
  const page = options?.page ?? 1;
  const perPage = options?.perPage ?? 6;

  try {
    const { data, headers } = await wpFetch<WPPost[]>(
      "/posts",
      {
        page,
        per_page: perPage,
        _embed: "author,wp:featuredmedia,wp:term",
        _fields:
          "id,date,modified,slug,status,type,link,title,excerpt,author,featured_media,categories,yoast_head_json,_links,_embedded",
        categories: options?.categoryId,
        search: options?.search,
        status: "publish",
      },
      { tags: ["posts"] }
    );

    const total = Number(headers.get("X-WP-Total") ?? data.length);
    const totalPages = Number(headers.get("X-WP-TotalPages") ?? 1);

    return { items: data, total, totalPages, page, perPage };
  } catch (error) {
    if (canUseBundledDemo()) return demoPosts({ page, perPage, categoryId: options?.categoryId, search: options?.search });
    console.error("[wordpress.ts] getPosts failed:", error);
    return { items: [], total: 0, totalPages: 1, page, perPage };
  }
}

/**
 * Fetch a single blog post by slug. Supports draft mode via authenticated request.
 */
export async function getPostBySlug(
  slug: string,
  options?: { isDraft?: boolean }
): Promise<WPPost | null> {
  const isDraft = options?.isDraft ?? false;
  try {
    const { data } = await wpFetch<WPPost[]>(
      "/posts",
      {
        slug,
        _embed: "author,wp:featuredmedia,wp:term",
        status: isDraft ? "any" : "publish",
      },
      {
        isDraft,
        tags: ["posts", `post-${slug}`],
      }
    );
    return data[0] ?? null;
  } catch (error) {
    if (!isDraft && canUseBundledDemo()) return demoPostBySlug(slug);
    console.error(`[wordpress.ts] getPostBySlug(${slug}) failed:`, error);
    return null;
  }
}

/**
 * Fetch all published post slugs for generateStaticParams.
 */
export async function getAllPostSlugs(): Promise<string[]> {
  try {
    const { data } = await wpFetch<Array<Pick<WPPost, "slug">>>(
      "/posts",
      {
        per_page: 100,
        _fields: "slug",
        status: "publish",
      },
      { tags: ["posts"] }
    );
    return data.map((p) => p.slug);
  } catch {
    if (canUseBundledDemo()) return demoPostSlugs();
    return [];
  }
}

/**
 * Fetch all categories for navigation and filtering.
 */
export async function getCategories(): Promise<WPCategory[]> {
  try {
    const { data } = await wpFetch<WPCategory[]>(
      "/categories",
      {
        per_page: 50,
        hide_empty: false,
        _fields: "id,count,description,link,name,slug,taxonomy",
      },
      { tags: ["categories"] }
    );
    return data.filter((cat) => cat.slug !== "uncategorized");
  } catch (error) {
    if (canUseBundledDemo()) return demoCategories();
    console.error("[wordpress.ts] getCategories failed:", error);
    return [];
  }
}

/**
 * Fetch a single category by slug.
 */
export async function getCategoryBySlug(slug: string): Promise<WPCategory | null> {
  try {
    const { data } = await wpFetch<WPCategory[]>(
      "/categories",
      {
        slug,
        _fields: "id,count,description,link,name,slug,taxonomy",
      },
      { tags: ["categories", `category-${slug}`] }
    );
    return data[0] ?? null;
  } catch (error) {
    if (canUseBundledDemo()) return demoCategoryBySlug(slug);
    console.error(`[wordpress.ts] getCategoryBySlug(${slug}) failed:`, error);
    return null;
  }
}

/**
 * Fetch all Case Studies (Custom Post Type: case_study, rest_base: case-studies).
 */
export async function getCaseStudies(perPage = 12): Promise<WPCaseStudy[]> {
  try {
    const { data } = await wpFetch<WPCaseStudy[]>(
      "/case-studies",
      {
        per_page: perPage,
        _embed: "wp:featuredmedia",
        _fields:
          "id,date,modified,slug,status,type,link,title,excerpt,featured_media,acf,meta,yoast_head_json,_links,_embedded",
        status: "publish",
      },
      { tags: ["projects"] }
    );
    return data;
  } catch (error) {
    if (canUseBundledDemo()) return demoCaseStudies(perPage);
    console.error("[wordpress.ts] getCaseStudies failed:", error);
    return [];
  }
}

/**
 * Fetch a single Case Study by slug. Supports draft mode.
 */
export async function getCaseStudyBySlug(
  slug: string,
  options?: { isDraft?: boolean }
): Promise<WPCaseStudy | null> {
  const isDraft = options?.isDraft ?? false;
  try {
    const { data } = await wpFetch<WPCaseStudy[]>(
      "/case-studies",
      {
        slug,
        _embed: "wp:featuredmedia",
        status: isDraft ? "any" : "publish",
      },
      {
        isDraft,
        tags: ["projects", `project-${slug}`],
      }
    );
    return data[0] ?? null;
  } catch (error) {
    if (!isDraft && canUseBundledDemo()) return demoCaseStudyBySlug(slug);
    console.error(`[wordpress.ts] getCaseStudyBySlug(${slug}) failed:`, error);
    return null;
  }
}

/**
 * Fetch all Case Study slugs for generateStaticParams.
 */
export async function getAllCaseStudySlugs(): Promise<string[]> {
  try {
    const { data } = await wpFetch<Array<Pick<WPCaseStudy, "slug">>>(
      "/case-studies",
      {
        per_page: 100,
        _fields: "slug",
        status: "publish",
      },
      { tags: ["projects"] }
    );
    return data.map((c) => c.slug);
  } catch {
    if (canUseBundledDemo()) return demoCaseStudySlugs();
    return [];
  }
}
