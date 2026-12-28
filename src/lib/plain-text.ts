const INLINE_TAGS = /<\/?(?:strong|b|em|i|u|s|code|a)(?:\s[^>]*)?>/gi;

// The text a reader sees. Inline formatting can sit inside a word, so it leaves no gap;
// every other tag separates words.
export function htmlToText(html: string): string {
  return html
    .replace(INLINE_TAGS, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
