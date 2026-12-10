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
