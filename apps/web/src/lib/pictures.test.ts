import { describe, expect, it } from "vitest";

import { fitWithin, pictureProblem } from "./pictures";

const file = (name: string, type: string, bytes: number) => new File([new Uint8Array(bytes)], name, { type });

describe("pictureProblem", () => {
  it("accepts a JPG, PNG or WebP within the size", () => {
    expect(pictureProblem(file("a.jpg", "image/jpeg", 1024), 1024 * 1024)).toBeNull();
  });

  it("names the file that isn't a picture it can use", () => {
    expect(pictureProblem(file("deck.pdf", "application/pdf", 10), 1024 * 1024)).toBe('"deck.pdf" isn\'t a JPG, PNG or WebP picture');
  });

  it("says how big a picture may be", () => {
    expect(pictureProblem(file("big.png", "image/png", 3 * 1024 * 1024), 2 * 1024 * 1024)).toBe('"big.png" is over 2 MB. Pick a smaller one');
  });
});

describe("fitWithin", () => {
  it("leaves a small picture at its size", () => {
    expect(fitWithin(1200, 800, 2400)).toEqual({ width: 1200, height: 800 });
  });

  it("brings the longest side down to the limit and keeps the shape", () => {
    expect(fitWithin(4800, 3200, 2400)).toEqual({ width: 2400, height: 1600 });
    expect(fitWithin(3000, 6000, 2400)).toEqual({ width: 1200, height: 2400 });
  });
});
