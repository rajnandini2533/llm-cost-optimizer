export type Model = {
  name: string;
  tier: 1 | 2 | 3; // 3 = frontier
  input: number; // $ per 1M tokens
  cachedInput: number;
  output: number;
  batchDiscount: number; // 0.5 = 50% off
};

export type Line = {
  requests: number; // per month
  inputTokens: number;
  outputTokens: number;
  repeatedShare: number; // 0 to 1
  batchShare: number; // 0 to 1
};

export function monthlyCost(
  m: Model,
  l: Line,
  opts: { cache?: boolean; batch?: boolean } = {},
): number {
  const cached = opts.cache ? l.repeatedShare : 0;
  const inputPrice = m.input * (1 - cached) + m.cachedInput * cached;
  const base =
    (l.requests * (l.inputTokens * inputPrice + l.outputTokens * m.output)) / 1_000_000;
  return opts.batch ? base * (1 - l.batchShare * m.batchDiscount) : base;
}

// Order: downgrade, then caching, then batch, so nothing is counted twice
export function optimise(current: Model, models: Model[], l: Line, minTier: number) {
  const best = models
    .filter((m) => m.tier >= minTier)
    .reduce((a, b) => (monthlyCost(b, l) < monthlyCost(a, l) ? b : a), current);
  const now = monthlyCost(current, l);
  const downgraded = monthlyCost(best, l);
  const cached = monthlyCost(best, l, { cache: true });
  const final = monthlyCost(best, l, { cache: true, batch: true });
  return {
    model: best.name,
    now,
    final,
    savings: { downgrade: now - downgraded, caching: downgraded - cached, batch: cached - final },
  };
}
