import { describe, expect, it } from "vitest";

import { splitPost } from "./post-text";

describe("splitPost", () => {
  it("shows a short first line as the headline and the rest as text", () => {
    expect(splitPost("Our first ten users\n\nThey all came from one hostel.")).toEqual({
      headline: "Our first ten users",
      text: "They all came from one hostel.",
      isLong: false,
    });
  });

  it("shows a one-line post as a headline with no text under it", () => {
    expect(splitPost("  Which name is easier to say?  ")).toMatchObject({ headline: "Which name is easier to say?", text: "" });
  });

  it("keeps a post that opens with a paragraph whole", () => {
    const body = `${"word ".repeat(30).trim()}\nSecond line`;
    expect(splitPost(body)).toMatchObject({ headline: null, text: body });
  });

  it("folds long posts, by length or by lines", () => {
    expect(splitPost(`Title\n${"a".repeat(500)}`).isLong).toBe(true);
    expect(splitPost(`Title\n${"line\n".repeat(9)}`).isLong).toBe(true);
    expect(splitPost("Title\nShort").isLong).toBe(false);
  });
});
