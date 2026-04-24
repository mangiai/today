import { describe, expect, it } from "vitest";

import { DEFAULT_STRATEGY, getWeekday, validateStrategyMap } from "./strategy";

describe("strategy helpers", () => {
  it("returns monday for a monday date", () => {
    expect(getWeekday("2026-04-20")).toBe("monday");
  });

  it("validates full strategy maps", () => {
    expect(validateStrategyMap(DEFAULT_STRATEGY)).toBe(true);
    expect(validateStrategyMap({ monday: "only one day" })).toBe(false);
  });
});
