import type { Model } from "./cost";

// SAMPLE DATA ONLY. These prices are made up so the app can be tested.
// Replace every entry with real prices from PRICING_SOURCES.md before submitting.
export const MODELS: Model[] = [
  { name: "Sample Large (fake prices)", tier: 3, input: 10, cachedInput: 1, output: 30, batchDiscount: 0.5 },
  { name: "Sample Medium (fake prices)", tier: 2, input: 2, cachedInput: 0.2, output: 8, batchDiscount: 0.5 },
  { name: "Sample Small (fake prices)", tier: 1, input: 0.3, cachedInput: 0.03, output: 1.2, batchDiscount: 0.5 },
];
