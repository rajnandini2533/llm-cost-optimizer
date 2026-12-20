export type Quality = "frontier" | "good" | "cheapest";

export type FormLine = {
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  repeatedPct: number; // 0 to 100
  batchPct: number; // 0 to 100
  quality: Quality;
};

// Placeholder rule: the real tiers per task type go in MODEL_TIERS.md
export function minTier(q: Quality): 1 | 2 | 3 {
  return q === "frontier" ? 3 : q === "good" ? 2 : 1;
}

export function clamp(n: number, min: number, max: number): number {
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
}

export function newLine(model: string): FormLine {
  return { model, requests: 0, inputTokens: 0, outputTokens: 0, repeatedPct: 0, batchPct: 0, quality: "good" };
}
