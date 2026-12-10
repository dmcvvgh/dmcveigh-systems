// Scoring rules for the AI eval (specs/ai-eval.csv, run with `npm run eval`).
// Pure functions, no network, so the grader itself is tested (evalChecks.test.ts).
import type { TextEstimateResult } from "./mealText";

export interface EvalCase { id: string; input: string; expected: string; check: string; kind: string }
export type Verdict = { status: "pass" | "fail" | "skip"; got: string; why?: string };

/** Reads CSV text: handles quoted fields with commas, doubled quotes, and \r\n line ends. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

export function readCases(csvText: string): EvalCase[] {
  const [header, ...rows] = parseCsv(csvText);
  const col = (name: string) => header.findIndex((h) => h.trim().toLowerCase() === name);
  const at = (r: string[], name: string) => (col(name) >= 0 ? (r[col(name)] ?? "").trim() : "");
  return rows.map((r) => ({ id: at(r, "id"), input: at(r, "input"), expected: at(r, "expected"), check: at(r, "check"), kind: at(r, "kind") }));
}

/** "700-1200" is a range; "270" with a tolerance like 20% becomes 216-324. */
export function calorieRange(expected: string, percent: number): [number, number] | null {
  const range = expected.match(/^\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*$/);
  if (range) return [Number(range[1]), Number(range[2])];
  const n = Number(expected);
  if (!expected || !Number.isFinite(n)) return null;
  return [n * (1 - percent / 100), n * (1 + percent / 100)];
}

export function totalCalories(result: TextEstimateResult): number | null {
  return result.kind === "meal" ? result.items.reduce((s, i) => s + i.calories, 0) : null;
}

/** A short description of what the feature returned, for the results table. */
export function describe(result: TextEstimateResult): string {
  if (result.kind === "error") return `error: ${result.code}`;
  if (result.kind === "not-food") return "not food";
  const guessed = result.confidence === "low" ? "guessed" : "not guessed";
  return `${result.items.length} item(s), ${totalCalories(result)} kcal, ${guessed}`;
}

const YES = ["yes", "y", "true"];
const NO = ["no", "n", "false"];

/** Scores one row. Missing expected or check = skip (not counted in the score). */
export function score(c: EvalCase, result: TextEstimateResult): Verdict {
  const got = describe(result);
  const check = c.check.toLowerCase().trim();
  const expected = c.expected.trim();
  if (!check || !expected) return { status: "skip", got, why: "expected or check is blank in the CSV" };
  const ok = (pass: boolean, why?: string): Verdict => ({ status: pass ? "pass" : "fail", got, why: pass ? undefined : why });

  if (check === "not food") return ok(result.kind === "not-food", "expected not food");
  if (check === "exact match") return ok(got.toLowerCase() === expected.toLowerCase() || (expected === "not_food" && result.kind === "not-food"));

  const guessed = result.kind === "meal" && result.confidence === "low";
  if (check === "guessed") {
    if (YES.includes(expected.toLowerCase())) return ok(guessed, "expected the guessed pop-up");
    if (NO.includes(expected.toLowerCase())) return ok(result.kind === "meal" && !guessed, "expected no pop-up");
    return { status: "skip", got, why: `expected for "guessed" must be yes or no, not "${expected}"` };
  }

  if (check === "item count") {
    const n = Number(expected);
    if (!Number.isInteger(n)) return { status: "skip", got, why: `expected for "item count" must be a whole number, not "${expected}"` };
    return ok(result.kind === "meal" && result.items.length === n, `expected ${n} item(s)`);
  }

  // "calories within 20%" and "guessed calories within 40%" (guessed + calories); a range like 700-1200 ignores the %.
  const cal = check.match(/^(guessed )?calories(?: within (\d+(?:\.\d+)?)\s*%)?$/);
  if (cal) {
    const percent = cal[2] ? Number(cal[2]) : 20;
    const range = calorieRange(expected, percent);
    if (!range) return { status: "skip", got, why: `expected must be calories like 270 or a range like 700-1200, not "${expected}"` };
    const kcal = totalCalories(result);
    const inRange = kcal !== null && kcal >= range[0] && kcal <= range[1];
    const why = `expected ${Math.round(range[0])}-${Math.round(range[1])} kcal${cal[1] ? " and the guessed pop-up" : ""}`;
    return ok(inRange && (!cal[1] || guessed), why);
  }

  return { status: "skip", got, why: `unknown check "${c.check}"` };
}
