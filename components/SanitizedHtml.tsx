import { sanitizeWordPressHtml } from "@/lib/sanitize";

interface SanitizedHtmlProps {
  html: string | undefined | null;
  className?: string;
}

export function SanitizedHtml({ html, className = "" }: SanitizedHtmlProps) {
  const cleanHtml = sanitizeWordPressHtml(html);

  if (!cleanHtml) {
    return null;
  }

  return (
    <div
      className={`wp-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
