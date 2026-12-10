// Runs the AI eval (Lab 8 Part C): npm run eval
// Reads specs/ai-eval.csv, sends each input through the SAME function, prompt, and model the app's
// route uses (estimateMealFromText), scores each row, prints the results, and appends them with
// the date and the prompt file's git commit hash to specs/ai-eval-results.md.
// Needs GEMINI_API_KEY (and GEMINI_MODEL) in app/.env.local. Each row is one real model call.
import { execSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readCases, score, type Verdict } from "../src/lib/evalChecks";
import { DEFAULT_MODEL, estimateMealFromText, type Usage } from "../src/lib/mealText";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(appDir, "..");
const CSV = path.join(repoDir, "specs", "ai-eval.csv");
const RESULTS = path.join(repoDir, "specs", "ai-eval-results.md");
const PROMPT = "app/prompts/meal-estimate.ts";
// Gemini 3.8 Flash paid-tier prices in USD per 1M tokens (output includes thinking tokens).
// Source: https://ai.google.dev/gemini-api/docs/pricing, checked 2026-12-10. Update if they change.
const PRICES = [
  { label: "intro price until 2026-12-31", input: 0.75, output: 3.75 },
  { label: "standard price from 2027-01-01", input: 1.5, output: 7.5 },
];
const CALLS_PER_MONTH = 20 * 30; // the lab's assumption: 20 uses a day
const PAUSE_MS = 1500; // stay under the free tier's requests-per-minute limit
const RETRY_MS = 10000; // wait before retrying a failed call

const envFile = path.join(appDir, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);
if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set. Add it to app/.env.local (npm run setup-env), then run npm run eval again.");
  process.exit(1);
}
const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

function git(cmd: string): string {
  try { return execSync(`git ${cmd}`, { cwd: repoDir, encoding: "utf8" }).trim(); } catch { return ""; }
}
const promptHash = git(`log -1 --format=%h -- ${PROMPT}`) || "uncommitted";
const promptChanged = git(`status --porcelain -- ${PROMPT}`) !== "";

const cases = readCases(readFileSync(CSV, "utf8"));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

console.log(`Eval: ${cases.length} rows, model ${model}, prompt ${promptHash}${promptChanged ? " + uncommitted changes" : ""}\n`);

const results: { id: string; input: string; kind: string; check: string; expected: string; verdict: Verdict }[] = [];
const tokens: Usage = { inputTokens: 0, outputTokens: 0 };
let calls = 0;
for (const [i, c] of cases.entries()) {
  if (i > 0) await sleep(PAUSE_MS);
  let { result, usage, detail } = await estimateMealFromText(c.input, { model });
  if (result.kind === "error" && result.code === "api-failed") {
    if (detail && /^429/.test(detail) && /per ?day|limit: 0\b/i.test(detail)) {
      // A daily limit, or no free calls at all for this model: waiting will not help, so stop
      // here instead of saving a run full of errors.
      console.log(`\nStopped at row #${c.id}: ${detail}`);
      console.log(
        "This is a DAILY free-tier limit (or this model has no free calls). Nothing was saved.\n" +
          "Either wait until it resets (midnight Pacific time), or set GEMINI_MODEL in app/.env.local\n" +
          "to a model that has free calls (check aistudio.google.com/rate-limit), then run npm run eval again.",
      );
      process.exit(1);
    }
    // A per-minute limit or a brief failure: wait (as long as Google asks, up to 70 s), then try once more.
    const asked = Number(detail?.match(/retry in ([\d.]+)s/i)?.[1]);
    const wait = Number.isFinite(asked) ? Math.min(70, Math.ceil(asked) + 2) * 1000 : RETRY_MS;
    console.log(`      (call failed, waiting ${Math.round(wait / 1000)} s and trying again)`);
    await sleep(wait);
    ({ result, usage, detail } = await estimateMealFromText(c.input, { model }));
  }
  if (detail) console.log(`      Gemini error: ${detail}`);
  if (usage) { tokens.inputTokens += usage.inputTokens; tokens.outputTokens += usage.outputTokens; calls++; }
  const verdict = score(c, result);
  results.push({ ...c, verdict });
  const mark = verdict.status === "pass" ? "PASS" : verdict.status === "fail" ? "FAIL" : "SKIP";
  console.log(`${mark}  #${c.id.padEnd(3)} ${c.input.slice(0, 45).padEnd(45)}  got: ${verdict.got}${verdict.why ? `  (${verdict.why})` : ""}`);
}

const scored = results.filter((r) => r.verdict.status !== "skip");
const passed = scored.filter((r) => r.verdict.status === "pass").length;
const skipped = results.length - scored.length;

const byKind = new Map<string, { pass: number; total: number }>();
for (const r of scored) {
  const k = byKind.get(r.kind || "(none)") ?? { pass: 0, total: 0 };
  k.total++; if (r.verdict.status === "pass") k.pass++;
  byKind.set(r.kind || "(none)", k);
}
const kindLine = [...byKind].map(([k, v]) => `${k} ${v.pass}/${v.total}`).join(", ");
const avgIn = calls ? Math.round(tokens.inputTokens / calls) : 0;
const avgOut = calls ? Math.round(tokens.outputTokens / calls) : 0;

const usd = (n: number) => `$${n < 0.01 ? n.toFixed(5) : n.toFixed(2)}`;
const costLines = PRICES.map((p) => {
  const perCall = (avgIn * p.input + avgOut * p.output) / 1_000_000;
  return `${p.label}: ${usd(perCall)} per call, ${usd(perCall * CALLS_PER_MONTH)} per month at 20 calls a day`;
});

console.log(`\nScore: ${passed}/${scored.length} passed${skipped ? ` (${skipped} skipped)` : ""}`);
if (kindLine) console.log(`By kind: ${kindLine}`);
console.log(`Tokens: ${tokens.inputTokens} in, ${tokens.outputTokens} out over ${calls} calls (avg ${avgIn} in / ${avgOut} out per call)`);
if (calls) console.log(`Cost (paid tier; free tier is $0):\n  ${costLines.join("\n  ")}`);

const date = new Date().toISOString().slice(0, 10);
const lines = [
  `## Run ${date}: ${passed}/${scored.length}${skipped ? ` (${skipped} skipped)` : ""}`,
  "",
  `- Model: \`${model}\``,
  `- Prompt: \`${PROMPT}\` at commit \`${promptHash}\`${promptChanged ? " **plus uncommitted changes**" : ""}`,
  `- By kind: ${kindLine || "none scored"}`,
  `- Tokens: ${tokens.inputTokens} in / ${tokens.outputTokens} out over ${calls} calls (avg ${avgIn} in / ${avgOut} out per call)`,
  ...(calls ? [`- Cost (paid tier; free tier is $0): ${costLines.join("; ")}`] : []),
  "",
  "| id | input | kind | check | expected | got | result |",
  "|---|---|---|---|---|---|---|",
  ...results.map((r) => `| ${r.id} | ${cell(r.input)} | ${cell(r.kind)} | ${cell(r.check)} | ${cell(r.expected)} | ${cell(r.verdict.got)} | ${r.verdict.status.toUpperCase()}${r.verdict.why ? `: ${cell(r.verdict.why)}` : ""} |`),
  "",
  "**What I changed before this run, and what I noticed:** _write this yourself_",
  "",
];
if (!existsSync(RESULTS)) writeFileSync(RESULTS, "# AI eval results\n\nEach run of `npm run eval` adds a section below (newest last).\n\n");
appendFileSync(RESULTS, lines.join("\n") + "\n");
console.log(`\nSaved to specs/ai-eval-results.md`);
