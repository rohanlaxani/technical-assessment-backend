export interface WPRenderedText {
  rendered: string;
  protected?: boolean;
}

export interface WPMediaSize {
  file: string;
  width: number;
  height: number;
  mime_type: string;
  source_url: string;
}

export interface WPMedia {
  id: number;
  source_url: string;
  alt_text: string;
  caption?: WPRenderedText;
  media_details?: {
    width?: number;
    height?: number;
    sizes?: Record<string, WPMediaSize>;
  };
}

export interface WPAuthor {
  id: number;
  name: string;
  slug: string;
  description?: string;
  avatar_urls?: Record<string, string>;
}

export interface WPCategory {
  id: number;
  count: number;
  description: string;
  link: string;
  name: string;
  slug: string;
  taxonomy: "category";
}

export interface WPYoastOgImage {
  url: string;
  width?: number;
  height?: number;
  type?: string;
}

export interface WPYoastHeadJson {
  title?: string;
  description?: string;
  canonical?: string;
  og_locale?: string;
  og_type?: string;
  og_title?: string;
  og_description?: string;
  og_url?: string;
  og_site_name?: string;
  og_image?: WPYoastOgImage[];
  twitter_card?: string;
}

export interface WPEmbedded {
  author?: WPAuthor[];
  "wp:featuredmedia"?: WPMedia[];
  "wp:term"?: WPCategory[][];
}

export interface WPPost {
  id: number;
  date: string;
  modified?: string;
  slug: string;
  status: "publish" | "draft" | "pending" | "private" | "future";
  type: string;
  link: string;
  title: WPRenderedText;
  content: WPRenderedText;
  excerpt: WPRenderedText;
  author: number;
  featured_media: number;
  categories: number[];
  yoast_head_json?: WPYoastHeadJson;
  _embedded?: WPEmbedded;
}

export interface WPCaseStudyFields {
  client_name: string;
  project_url: string;
  completion_year: number | null;
}

export interface WPCaseStudy {
  id: number;
  date: string;
  modified?: string;
  slug: string;
  status: "publish" | "draft" | "pending" | "private" | "future";
  type: string;
  link: string;
  title: WPRenderedText;
  content: WPRenderedText;
  excerpt: WPRenderedText;
  featured_media: number;
  acf?: Partial<WPCaseStudyFields>;
  meta?: Partial<WPCaseStudyFields>;
  yoast_head_json?: WPYoastHeadJson;
  _embedded?: WPEmbedded;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  totalPages: number;
  page: number;
  perPage: number;
}
