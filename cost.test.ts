import { describe, expect, it } from "vitest";
import { monthlyCost, optimise, type Line, type Model } from "../lib/cost";

const big: Model = { name: "big", tier: 3, input: 10, cachedInput: 1, output: 30, batchDiscount: 0.5 };
const small: Model = { name: "small", tier: 1, input: 1, cachedInput: 0.1, output: 3, batchDiscount: 0.5 };
const line: Line = { requests: 1000, inputTokens: 1000, outputTokens: 1000, repeatedShare: 0.5, batchShare: 0.5 };

describe("cost engine", () => {
  it("computes base cost", () => expect(monthlyCost(big, line)).toBeCloseTo(40));
  it("applies caching", () => expect(monthlyCost(big, line, { cache: true })).toBeCloseTo(35.5));
  it("applies batch discount", () => expect(monthlyCost(big, line, { batch: true })).toBeCloseTo(30));
  it("respects the minimum tier", () => expect(optimise(big, [small], line, 3).model).toBe("big"));
  it("picks the cheaper model", () => expect(optimise(big, [small], line, 1).model).toBe("small"));
  it("does not double count savings", () => {
    const r = optimise(big, [small], line, 1);
    const total = r.savings.downgrade + r.savings.caching + r.savings.batch;
    expect(total).toBeCloseTo(r.now - r.final);
  });
});
