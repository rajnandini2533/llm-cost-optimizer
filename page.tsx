"use client";
import { useEffect, useState } from "react";
import { monthlyCost, optimise } from "../lib/cost";
import { MODELS } from "../lib/models";
import { clamp, minTier, newLine, type FormLine, type Quality } from "../lib/workload";

const KEY = "workload-v1";
const money = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const box = { display: "block", width: "100%", padding: 8, marginBottom: 10 } as const;

export default function Page() {
  const [lines, setLines] = useState<FormLine[]>([newLine(MODELS[0].name)]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setLines(JSON.parse(saved));
    } catch {
      /* storage unavailable: start fresh */
    }
  }, []);

  function update(i: number, patch: Partial<FormLine>) {
    const next = lines.map((l, j) => (j === i ? { ...l, ...patch } : l));
    setLines(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  const num = (i: number, k: keyof FormLine, label: string, max = 1e12) => (
    <label>
      {label}
      <input
        type="number"
        min={0}
        style={box}
        value={Number(lines[i][k]) || ""}
        onChange={(e) => update(i, { [k]: clamp(Number(e.target.value), 0, max) })}
      />
    </label>
  );

  const results = lines.map((l) => {
    const current = MODELS.find((m) => m.name === l.model) ?? MODELS[0];
    const data = { requests: l.requests, inputTokens: l.inputTokens, outputTokens: l.outputTokens, repeatedShare: l.repeatedPct / 100, batchShare: l.batchPct / 100 };
    return { l, ...optimise(current, MODELS, data, minTier(l.quality)), base: monthlyCost(current, data) };
  });
  const now = results.reduce((s, r) => s + r.now, 0);
  const final = results.reduce((s, r) => s + r.final, 0);
  const lever = (k: "downgrade" | "caching" | "batch") => results.reduce((s, r) => s + r.savings[k], 0);
  const saved = now - final;

  return (
    <main>
      <h1>What does your LLM workload cost?</h1>
      {lines.map((l, i) => (
        <fieldset key={i} style={{ marginBottom: 16 }}>
          <legend>Workload line {i + 1}</legend>
          <label>
            Current model
            <select style={box} value={l.model} onChange={(e) => update(i, { model: e.target.value })}>
              {MODELS.map((m) => <option key={m.name}>{m.name}</option>)}
            </select>
          </label>
          {num(i, "requests", "Requests per month")}
          {num(i, "inputTokens", "Input tokens per request")}
          {num(i, "outputTokens", "Output tokens per request")}
          {num(i, "repeatedPct", "Repeated prefix (% of input)", 100)}
          {num(i, "batchPct", "Requests that can wait 24h (%)", 100)}
          <label>
            Quality needed
            <select style={box} value={l.quality} onChange={(e) => update(i, { quality: e.target.value as Quality })}>
              <option value="frontier">Must stay frontier</option>
              <option value="good">Good enough is fine</option>
              <option value="cheapest">Cheapest that works</option>
            </select>
          </label>
        </fieldset>
      ))}
      <button onClick={() => { const next = [...lines, newLine(MODELS[0].name)]; setLines(next); }}>
        + Add line
      </button>

      <section aria-live="polite" style={{ marginTop: 24 }}>
        <h2>Results</h2>
        <p>Spend today: <strong>{money(now)}/month</strong></p>
        <p>Optimised: <strong>{money(final)}/month</strong></p>
        <p style={{ fontSize: 24 }}>You could save <strong>{money(saved * 12)}/year</strong></p>
        {saved < 50 && <p>Your setup is already efficient, so we are not inventing savings.</p>}
        {(["downgrade", "caching", "batch"] as const).map((k) => (
          <div key={k}>
            {k}: {money(lever(k))}
            <div style={{ background: "#2563eb", height: 10, width: `${saved > 0 ? Math.max(0, (lever(k) / saved) * 100) : 0}%` }} />
          </div>
        ))}
        <h3>Per line</h3>
        <ul>
          {results.map((r, i) => (
            <li key={i}>
              {r.l.model} ({money(r.now)}) to {r.model} ({money(r.final)}): saves {money(r.now - r.final)}/month
            </li>
          ))}
        </ul>
        <small>Sample prices only until real prices are added.</small>
      </section>
    </main>
  );
}
