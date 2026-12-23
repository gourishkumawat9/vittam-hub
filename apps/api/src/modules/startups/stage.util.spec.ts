import { deriveOverallStage } from "./stage.util";

describe("deriveOverallStage", () => {
  it("is IDEA when nothing has progressed", () => {
    expect(deriveOverallStage("CONCEPT", "NONE", "BOOTSTRAPPED")).toBe("IDEA");
    expect(deriveOverallStage("CONCEPT", "NONE", "BOOTSTRAPPED", "IDEA")).toBe("IDEA");
  });

  it("takes the founder's word between Idea and Validation, which the axes can't tell apart", () => {
    expect(deriveOverallStage("CONCEPT", "NONE", "BOOTSTRAPPED", "VALIDATION")).toBe("VALIDATION");
  });

  it("doesn't take the founder's word for anything the axes can check", () => {
    expect(deriveOverallStage("CONCEPT", "NONE", "BOOTSTRAPPED", "REVENUE")).toBe("IDEA");
    expect(deriveOverallStage("PROTOTYPE", "NONE", "BOOTSTRAPPED", "VALIDATION")).toBe("PROTOTYPE");
  });

  it("takes the furthest-progressed axis, not the average", () => {
    // Pre-revenue, bootstrapped, but a fully scaled product should read as SCALING.
    expect(deriveOverallStage("SCALED", "NONE", "BOOTSTRAPPED")).toBe("SCALING");
  });

  it("revenue can outrun funding", () => {
    expect(deriveOverallStage("LIVE", "PROFITABLE", "BOOTSTRAPPED")).toBe("REVENUE");
  });

  it("funding can outrun revenue", () => {
    expect(deriveOverallStage("PROTOTYPE", "NONE", "SERIES_A")).toBe("FUNDED");
  });

  it("a public company is a UNICORN regardless of the other two axes", () => {
    expect(deriveOverallStage("CONCEPT", "NONE", "PUBLIC")).toBe("UNICORN");
  });

  it("is monotonic — improving any single axis never lowers the result", () => {
    const before = deriveOverallStage("PROTOTYPE", "PILOT", "PRE_SEED");
    const after = deriveOverallStage("LIVE", "PILOT", "PRE_SEED");
    const stageOrder = ["IDEA", "VALIDATION", "PROTOTYPE", "MVP", "CUSTOMERS", "REVENUE", "FUNDED", "SCALING", "UNICORN"];
    expect(stageOrder.indexOf(after)).toBeGreaterThanOrEqual(stageOrder.indexOf(before));
  });
});
