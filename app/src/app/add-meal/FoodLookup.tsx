"use client";
// Look up a food by name (Open Food Facts, through our own /api/food route) and fill in the form.
import { useState } from "react";
import { FOOD_ERRORS, scaleFood, type FoodErrorCode, type FoodResult } from "@/lib/food";

const field = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base";

export interface Picked { name: string; calories: number; protein: number; fats: number; carbs: number }

export default function FoodLookup({ onPick }: { onPick: (food: Picked) => void }) {
  const [q, setQ] = useState("");
  const [grams, setGrams] = useState("100");
  const [results, setResults] = useState<FoodResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function search() {
    setError(null);
    setResults(null);
    setBusy(true);
    try {
      // The browser only ever calls our own route, never Open Food Facts directly.
      const res = await fetch(`/api/food?q=${encodeURIComponent(q.trim())}`);
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        const code = (body?.error ?? "unavailable") as FoodErrorCode;
        setError(FOOD_ERRORS[code] ?? FOOD_ERRORS.unavailable);
      } else if (!body || !Array.isArray(body.results)) {
        setError(FOOD_ERRORS.unexpected);
      } else {
        setResults(body.results as FoodResult[]);
      }
    } catch {
      setError(FOOD_ERRORS.unavailable); // our own route could not be reached
    } finally {
      setBusy(false);
    }
  }

  const amount = Number(grams);
  const amountOk = Number.isFinite(amount) && amount > 0;

  return (
    <section aria-label="Look up a food" className="space-y-2 rounded-xl bg-gray-50 p-3">
      <h2 className="text-sm font-semibold">Look up a food (optional)</h2>
      <div className="grid grid-cols-[1fr_5rem] gap-2">
        <label className="block text-sm font-medium">
          Food name
          <input className={field} value={q} placeholder="greek yogurt" onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); search(); } }} />
        </label>
        <label className="block text-sm font-medium">
          Grams
          <input className={field} inputMode="decimal" value={grams} onChange={(e) => setGrams(e.target.value)} />
        </label>
      </div>
      <button type="button" disabled={busy} onClick={search} className="min-h-11 w-full rounded-xl bg-gray-800 font-semibold text-white disabled:opacity-60">
        {busy ? "Looking..." : "Look up"}
      </button>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {results && results.length === 0 && <p className="text-sm text-gray-600">No matches. Try another name, or enter the numbers by hand.</p>}
      {results && results.length > 0 && !amountOk && <p role="alert" className="text-sm text-red-700">Enter the grams you ate, like 150.</p>}
      {results && results.length > 0 && amountOk && (
        <ul className="space-y-1">
          {results.map((r, i) => {
            const s = scaleFood(r, amount);
            return (
              <li key={`${r.name}-${i}`}>
                <button type="button" onClick={() => onPick(s)} className="w-full rounded-lg border border-gray-300 bg-white p-2 text-left text-sm">
                  <span className="block font-medium">{s.name}</span>
                  <span className="text-gray-600">{amount} g: {s.calories} cal, {s.protein} g protein, {s.fats} g fat, {s.carbs} g carbs</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-gray-500">Data from Open Food Facts. Check the numbers before you save.</p>
    </section>
  );
}
