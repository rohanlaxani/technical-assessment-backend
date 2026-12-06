import DOMPurify from "isomorphic-dompurify";

/**
 * Sanitizes untrusted WordPress HTML content on both server and client
 * to prevent XSS while preserving safe editorial markup.
 */
export function sanitizeWordPressHtml(dirtyHtml: string | undefined | null): string {
  if (!dirtyHtml) return "";

  return DOMPurify.sanitize(dirtyHtml, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ["target", "rel", "loading", "decoding"],
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover"],
  });
}

/**
 * Strips HTML tags and decodes common entities for plain-text excerpts and metadata.
 */
export function stripHtml(html: string | undefined | null): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#039;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}
