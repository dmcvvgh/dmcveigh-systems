import { describe, expect, it } from "vitest";
import { assign, clearSlot, dayCalories, EMPTY_PLAN, mealsForDay, parsePlan, toggleCheat } from "./mealPlan";
import { RECIPES } from "./recipes";
import { EXERCISES, PARTS, STYLES } from "./exercises";

describe("meal plan", () => {
  it("assigns and clears a slot", () => {
    const p = assign(EMPTY_PLAN, 1, "lunch", "turkey-wrap");
    expect(mealsForDay(p, 1).map((m) => m.recipe.id)).toEqual(["turkey-wrap"]);
    expect(mealsForDay(clearSlot(p, 1, "lunch"), 1)).toEqual([]);
  });
  it("lists meals in meal order and adds up calories", () => {
    let p = assign(EMPTY_PLAN, 2, "dinner", "turkey-chili");
    p = assign(p, 2, "breakfast", "overnight-oats");
    expect(mealsForDay(p, 2).map((m) => m.slot)).toEqual(["breakfast", "dinner"]);
    expect(dayCalories(p, 2)).toBe(380 + 520);
  });
  it("toggles cheat days and keeps them sorted", () => {
    let p = toggleCheat(EMPTY_PLAN, 6);
    p = toggleCheat(p, 0);
    expect(p.cheatDays).toEqual([0, 6]);
    expect(toggleCheat(p, 6).cheatDays).toEqual([0]);
  });
  it("survives damaged saved text", () => {
    expect(parsePlan("nope")).toEqual(EMPTY_PLAN);
    const p = parsePlan(JSON.stringify({ slots: { "1-lunch": "x", "9-lunch": "y", "1-brunch": "z" }, cheatDays: [3, 3, 9, "a"] }));
    expect(p.slots).toEqual({ "1-lunch": "x" });
    expect(p.cheatDays).toEqual([3]);
  });
  it("ignores a recipe that was removed", () => {
    expect(mealsForDay(assign(EMPTY_PLAN, 0, "snack", "gone"), 0)).toEqual([]);
  });
});

describe("content", () => {
  it("has unique recipe ids and sensible numbers", () => {
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length);
    for (const r of RECIPES) {
      expect(r.calories).toBeGreaterThan(0);
      expect(r.ingredients.length).toBeGreaterThan(0);
    }
  });
  it("has every slot covered", () => {
    for (const s of ["breakfast", "lunch", "dinner", "snack"]) expect(RECIPES.some((r) => r.slot === s)).toBe(true);
  });
  it("has exercises for each style and body part", () => {
    for (const s of STYLES) for (const p of PARTS) expect(EXERCISES[s.id][p.id].length).toBeGreaterThanOrEqual(3);
  });
});
