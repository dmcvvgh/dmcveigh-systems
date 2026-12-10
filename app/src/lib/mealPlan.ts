// The weekly meal plan: which recipe goes in which slot on which day, and which days are cheat days.
// Days are 0 (Sunday) to 6 (Saturday), like the rest of the app. Pure functions, so they are easy to test.
import { recipeById, SLOTS, type Slot } from "./recipes";

export interface MealPlan {
  slots: Record<string, string>; // "dayIndex-slot" -> recipe id
  cheatDays: number[];
}

export const EMPTY_PLAN: MealPlan = { slots: {}, cheatDays: [] };
export const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const key = (day: number, slot: Slot) => `${day}-${slot}`;

export function assign(plan: MealPlan, day: number, slot: Slot, recipeId: string): MealPlan {
  return { ...plan, slots: { ...plan.slots, [key(day, slot)]: recipeId } };
}

export function clearSlot(plan: MealPlan, day: number, slot: Slot): MealPlan {
  const slots = { ...plan.slots };
  delete slots[key(day, slot)];
  return { ...plan, slots };
}

export function toggleCheat(plan: MealPlan, day: number): MealPlan {
  const has = plan.cheatDays.includes(day);
  return { ...plan, cheatDays: (has ? plan.cheatDays.filter((d) => d !== day) : [...plan.cheatDays, day]).sort((a, b) => a - b) };
}

/** The recipes planned for a day, in meal order. Slots whose recipe no longer exists are skipped. */
export function mealsForDay(plan: MealPlan, day: number) {
  return SLOTS.flatMap(({ id }) => {
    const r = recipeById(plan.slots[key(day, id)] ?? "");
    return r ? [{ slot: id, recipe: r }] : [];
  });
}

export function dayCalories(plan: MealPlan, day: number): number {
  return mealsForDay(plan, day).reduce((sum, m) => sum + m.recipe.calories, 0);
}

/** Reads saved text and fixes anything damaged. */
export function parsePlan(raw: string | null): MealPlan {
  try {
    const s = JSON.parse(raw ?? "null");
    if (!s || typeof s !== "object") return EMPTY_PLAN;
    const slots: Record<string, string> = {};
    for (const [k, v] of Object.entries(s.slots ?? {})) if (/^[0-6]-(breakfast|lunch|dinner|snack)$/.test(k) && typeof v === "string") slots[k] = v;
    const cheatDays = Array.isArray(s.cheatDays) ? [...new Set<number>(s.cheatDays.filter((d: unknown) => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6))].sort((a, b) => a - b) : [];
    return { slots, cheatDays };
  } catch {
    return EMPTY_PLAN;
  }
}
