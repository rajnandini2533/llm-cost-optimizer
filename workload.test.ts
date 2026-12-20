import { describe, expect, it } from "vitest";
import { clamp, minTier } from "../lib/workload";

describe("workload helpers", () => {
  it("maps quality to a minimum tier", () => {
    expect(minTier("frontier")).toBe(3);
    expect(minTier("good")).toBe(2);
    expect(minTier("cheapest")).toBe(1);
  });
  it("clamps bad numbers", () => {
    expect(clamp(150, 0, 100)).toBe(100);
    expect(clamp(-5, 0, 100)).toBe(0);
    expect(clamp(NaN, 0, 100)).toBe(0);
  });
});
