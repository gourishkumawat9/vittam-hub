import { DocumentType, FundingType, Industry, MilestoneType, StartupStage } from "@vittamhub/types";
import { describe, expect, it } from "vitest";

import { DOCUMENT_LABEL, FUNDING_TYPE_LABEL, INDUSTRY_LABEL, MILESTONE_LABEL, STAGE_LABEL } from "./startup-options";
import { isImageUrl } from "./utils";

describe("labels", () => {
  // Without its own label a code is only tidied up, which is how "AI_ML" was once shown as "Ai Ml" on public profiles.
  it.each([
    ["stage", StartupStage, STAGE_LABEL],
    ["industry", Industry, INDUSTRY_LABEL],
    ["milestone", MilestoneType, MILESTONE_LABEL],
    ["funding type", FundingType, FUNDING_TYPE_LABEL],
    ["document", DocumentType, DOCUMENT_LABEL],
  ])("every %s has its own words", (_name, codes, labels) => {
    expect(Object.values(codes).filter((code) => !labels[code])).toEqual([]);
  });
});

describe("isImageUrl", () => {
  const id = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";

  it("knows an uploaded picture, which has no file extension", () => {
    expect(isImageUrl(`https://cdn.example.com/pictures/${id}/${id}`)).toBe(true);
  });

  it("knows a pasted picture link, and leaves other links as links", () => {
    expect(isImageUrl("https://example.com/launch.PNG")).toBe(true);
    expect(isImageUrl("https://example.com/pictures/launch-story")).toBe(false);
  });
});
