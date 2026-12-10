"use client";
// Add a meal by describing it in words (specs/ai-feature.md). The text goes to our own server route,
// which asks Gemini; the browser never sees the API key. Nothing is saved until the user confirms.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import MealReview from "@/components/MealReview";
import { nowForInput } from "@/lib/meals";
import { combineRows, type Row } from "@/lib/mealRows";
import type { MealItem } from "@/lib/mealText";
import { addMeal } from "@/lib/useMeals";

const MAX_TEXT = 500; // same limit as the server (MAX_MEAL_TEXT)

type Stage =
  | { name: "write" }
  | { name: "estimating" }
  | { name: "review"; showGuessNotice: boolean }
  | { name: "not-food" }
  | { name: "failed"; message: string };

const FAILED_MESSAGES: Record<string, string> = {
  "no-key": "Meal estimates are not set up yet (the server has no API key).",
  "api-failed": "We couldn't reach the estimate service. It may be busy or your connection dropped.",
  "bad-reply": "We got an answer we couldn't read.",
  "bad-input": "Please describe your meal in 1 to 500 characters.",
};
const DEFAULT_FAILED = "Something went wrong getting your estimate.";

const field = "w-full rounded-lg border border-gray-300 px-3 py-3 text-base";
const primary = "inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-green-700 px-4 font-semibold text-white disabled:opacity-50";
const secondary = "inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-gray-200 px-4 font-semibold text-gray-900";

function toRow(item: MealItem): Row {
  const name = item.quantity ? `${item.name} (${item.quantity})` : item.name;
  const note = item.adjusted ? "The numbers didn't add up, so we recalculated calories from the macros. Please check." : undefined;
  return { name, calories: String(item.calories), protein: String(item.protein), fats: String(item.fats), carbs: String(item.carbs), estimated: item.estimated, note };
}

export default function DescribeFlow() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage>({ name: "write" });
  const [rows, setRows] = useState<Row[]>([]);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [eatenAt, setEatenAt] = useState<string | null>(null);
  const defaultTime = useSyncExternalStore(() => () => {}, nowForInput, () => "");
  const timeValue = eatenAt ?? defaultTime;
  const trimmed = text.trim();

  async function estimate(e: React.FormEvent) {
    e.preventDefault();
    if (trimmed.length === 0 || trimmed.length > MAX_TEXT) return;
    setStage({ name: "estimating" });
    try {
      const res = await fetch("/api/estimate-meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const data = await res.json();
      if (data?.kind === "meal" && Array.isArray(data.items)) {
        setRows(data.items.map(toRow));
        setRowErrors({});
        setFormError(null);
        setStage({ name: "review", showGuessNotice: data.confidence === "low" });
      } else if (data?.kind === "not-food") {
        setStage({ name: "not-food" });
      } else {
        setStage({ name: "failed", message: FAILED_MESSAGES[data?.code] ?? DEFAULT_FAILED });
      }
    } catch {
      setStage({ name: "failed", message: DEFAULT_FAILED });
    }
  }

  async function confirm() {
    const r = combineRows(rows, timeValue);
    if (!r.ok) {
      setRowErrors(r.rowErrors);
      setFormError(r.formError);
      return;
    }
    setRowErrors({});
    if (await addMeal({ ...r.meal, source: "hand" })) router.push("/"); // saved as "hand" (decision B2)
    else setFormError("Could not save. Check your connection and try again.");
  }

  return (
    <div className="mx-auto max-w-sm space-y-4 p-4">
      <h1 className="text-xl font-semibold">Describe a meal</h1>

      {(stage.name === "write" || stage.name === "estimating") && (
        <form onSubmit={estimate} className="space-y-3">
          <label className="block text-sm font-medium">
            What did you eat?
            <textarea
              className={`${field} mt-1 h-28`}
              value={text}
              maxLength={MAX_TEXT}
              disabled={stage.name === "estimating"}
              placeholder="e.g. 3 scrambled eggs, 1 banana, and a chicken burrito"
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          <p className="text-right text-xs text-gray-500">{text.length}/{MAX_TEXT}</p>
          <p className="text-xs text-gray-600">Your description is sent to Google Gemini to estimate macros. You can check and edit everything before saving.</p>
          {stage.name === "estimating" && <p role="status" className="text-sm text-gray-700">Estimating your meal...</p>}
          <div className="flex gap-2">
            <Link href="/" className={secondary}>Cancel</Link>
            <button type="submit" className={primary} disabled={stage.name === "estimating" || trimmed.length === 0}>
              {stage.name === "estimating" ? "Estimating..." : "Estimate"}
            </button>
          </div>
        </form>
      )}

      {stage.name === "review" && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Is this right?</h2>
          <p className="text-sm text-gray-600">&ldquo;{trimmed}&rdquo;</p>
          <MealReview
            rows={rows}
            onRowsChange={setRows}
            rowErrors={rowErrors}
            timeValue={timeValue}
            onTimeChange={setEatenAt}
            formError={formError}
            onConfirm={confirm}
          />
          {stage.showGuessNotice && (
            // Pop-up for vague meals (low confidence): the ingredients are a guess, so ask the user to check them.
            <div className="fixed inset-0 z-10 grid place-items-center bg-black/40 p-4">
              <div role="dialog" aria-modal="true" aria-labelledby="guess-title" className="max-w-sm space-y-3 rounded-2xl bg-white p-4 shadow-lg">
                <h3 id="guess-title" className="text-lg font-semibold">We guessed some ingredients</h3>
                <p className="text-sm text-gray-700">
                  Your description didn&apos;t list everything, so we filled in a typical recipe. The highlighted items are estimates.
                  Change anything that&apos;s different, like steak instead of chicken, or remove what you didn&apos;t have.
                </p>
                <button type="button" autoFocus className={`${primary} w-full`} onClick={() => setStage({ name: "review", showGuessNotice: false })}>
                  Check ingredients
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {stage.name === "not-food" && (
        <section className="space-y-3">
          <p className="text-base font-medium">Hmm, I couldn&apos;t spot any food or drink in that. Try telling me what you ate, like &ldquo;2 eggs and toast&rdquo;.</p>
          <div className="flex gap-2">
            <button type="button" className={primary} onClick={() => setStage({ name: "write" })}>Try again</button>
            <Link href="/" className={secondary}>Exit</Link>
          </div>
        </section>
      )}

      {stage.name === "failed" && (
        <section className="space-y-3">
          <p role="alert" className="text-base font-medium">Sorry, the search failed. {stage.message}</p>
          <p className="text-sm text-gray-600">You can try again, enter the meal by hand, or exit.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} onClick={() => setStage({ name: "write" })}>Try again</button>
            <Link href="/add-meal" className={primary}>Enter by hand</Link>
            <Link href="/" className={secondary}>Exit</Link>
          </div>
        </section>
      )}
    </div>
  );
}
