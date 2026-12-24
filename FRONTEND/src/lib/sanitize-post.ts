import "server-only"; // sanitize-html is too large for the browser bundle.
import sanitizeHtml from "sanitize-html";

// What the post editor can produce, and nothing else. Keep in step with BACKEND/src/utils/sanitize-post.ts.
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6",
    "strong", "em", "u", "s", "a", "code", "pre", "blockquote", "ul", "ol", "li",
  ],
  allowedAttributes: { a: ["href", "target", "rel"], ol: ["start", "type"] },
  allowedClasses: { code: ["language-*"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow" }) },
};

/** Removes everything from post HTML that could run code or break the page. */
export const sanitizePostHtml = (html: string): string => sanitizeHtml(html, OPTIONS);
