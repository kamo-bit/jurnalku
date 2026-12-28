import "server-only";
import sanitizeHtml from "sanitize-html";

// Apply at both the write boundary and the read boundary for older journal data.
export function sanitizeJournalHtml(content: string): string {
  return sanitizeHtml(content, {
    allowedTags: ["p", "br", "strong", "em", "u", "s", "h1", "h2", "h3", "ul", "ol", "li", "blockquote", "pre", "code", "hr", "a"],
    allowedAttributes: { a: ["href", "rel"], ol: ["start"] },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "nofollow noopener noreferrer" }) },
  });
}
