/** Longest first line that still reads as a headline: about two lines on a phone. */
const HEADLINE_MAX = 90;
const LONG_CHARS = 420;
const LONG_LINES = 7;

/**
 * A post has one text field. When its first line is short, that line is shown
 * as a headline and the rest as running text, so a feed can be skimmed; a post
 * that opens with a paragraph stays a paragraph.
 */
export function splitPost(body: string): { headline: string | null; text: string; isLong: boolean } {
  const trimmed = body.trim();
  const [first = "", ...rest] = trimmed.split("\n");
  const headline = first.trim().length <= HEADLINE_MAX ? first.trim() : null;
  const text = headline === null ? trimmed : rest.join("\n").trim();
  return { headline, text, isLong: text.length > LONG_CHARS || text.split("\n").length > LONG_LINES };
}
