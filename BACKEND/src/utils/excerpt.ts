const LENGTH = 200;

/** How much of a post `excerptOf` needs. Tags count too, so it is far more than the excerpt itself. */
export const EXCERPT_SOURCE = 2000;

/** The first words of a post, as plain text. Works on the start of its HTML, even when that ends inside a tag. */
export function excerptOf(html: string): string {
    const text = html
        .replace(/<\/(p|h[1-6]|li|blockquote|pre)>|<(br|hr)\b/g, ' $&')
        .replace(/<[^>]*(>|$)/g, '')
        // The editor and `sanitizePostHtml` write no others. `&amp;` comes last, or "&amp;lt;" would become "<".
        .replace(/&nbsp;/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
    return text.length > LENGTH ? `${text.slice(0, LENGTH).replace(/\s\S*$/, '')}…` : text;
}
