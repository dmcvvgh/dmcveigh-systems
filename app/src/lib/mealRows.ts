// Editable food rows shared by the photo flow and the "Describe a meal" flow.
// Checks each row and combines them into one meal to save (S1-AC2, AC4).
import { validateMeal } from "./meals";

export interface Row { name: string; calories: string; protein: string; fats: string; carbs: string; estimated?: boolean; note?: string }

export const emptyRow = (): Row => ({ name: "", calories: "", protein: "", fats: "", carbs: "" });

export type CombineResult =
  | { ok: true; meal: { name: string; calories: number; protein: number; fats: number; carbs: number; eatenAt: string } }
  | { ok: false; rowErrors: Record<number, string>; formError: string | null };

export function combineRows(rows: Row[], eatenAt: string): CombineResult {
  if (rows.length === 0) return { ok: false, rowErrors: {}, formError: "Add at least one item, or cancel." };
  const rowErrors: Record<number, string> = {};
  let calories = 0, protein = 0, fats = 0, carbs = 0;
  let iso = "";
  rows.forEach((row, i) => {
    const r = validateMeal({ ...row, eatenAt });
    if (!r.ok) rowErrors[i] = r.errors.calories ?? r.errors.protein ?? r.errors.fats ?? r.errors.carbs ?? r.errors.eatenAt;
    else {
      calories += r.meal.calories; protein += r.meal.protein; fats += r.meal.fats; carbs += r.meal.carbs;
      iso = r.meal.eatenAt;
    }
  });
  if (Object.keys(rowErrors).length > 0) return { ok: false, rowErrors, formError: null };
  const name = rows.map((r) => r.name.trim()).filter(Boolean).join(", ") || "Meal";
  return { ok: true, meal: { name, calories, protein, fats, carbs, eatenAt: iso } };
}

/** Portion choices for the photo flow. The photo estimate is always for 1 portion. */
export const PORTION_OPTIONS = [0.5, 1, 1.5, 2, 3, 4, 6, 8];

/** Multiplies the numbers in every row by a factor (for example 1 portion to 2). Blank or invalid numbers are left alone. */
export function scaleRows(rows: Row[], factor: number): Row[] {
  const scale = (v: string) => {
    if (v.trim() === "" || !Number.isFinite(Number(v))) return v;
    return String(Math.round(Number(v) * factor));
  };
  return rows.map((r) => ({ ...r, calories: scale(r.calories), protein: scale(r.protein), fats: scale(r.fats), carbs: scale(r.carbs) }));
}
