import { describe, expect, it } from "vitest";
import { CALORIES_ERROR, dayTotals, groupByDay, mealToInput, mealsOn, parseMeals, validateMeal, type Meal } from "./meals";

const base = { name: "Chicken rice bowl", calories: "610", protein: "45", fats: "14", carbs: "70", eatenAt: "2026-11-25T12:40" };

describe("Meal calories check", () => {
  it("S1-AC10: rejects a meal with empty calories", () => {
    const r = validateMeal({ ...base, calories: "" });
    expect(r).toEqual({ ok: false, errors: { calories: CALORIES_ERROR } });
    expect(CALORIES_ERROR).toBe("Enter calories as a number, like 450");
  });
  it("S1-AC10: rejects calories that are text or negative", () => {
    expect(validateMeal({ ...base, calories: "lots" }).ok).toBe(false);
    expect(validateMeal({ ...base, calories: "-5" }).ok).toBe(false);
  });
  it("S1-AC10: accepts calories that are a number", () => {
    const r = validateMeal(base);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.meal.calories).toBe(610);
  });
});

describe("Adding a meal by hand", () => {
  it("S1-AC9: counts empty macros as 0", () => {
    const r = validateMeal({ ...base, protein: "", fats: "", carbs: "" });
    expect(r.ok && r.meal.protein + r.meal.fats + r.meal.carbs).toBe(0);
  });
  it("S1-AC9: rejects a macro that is not a number", () => {
    const r = validateMeal({ ...base, protein: "abc" });
    expect(!r.ok && r.errors.protein).toBeTruthy();
  });
  it("S1-AC9: names the meal \"Meal\" when no food name is given", () => {
    const r = validateMeal({ ...base, name: "  " });
    expect(r.ok && r.meal.name).toBe("Meal");
  });
  it("S1-AC9: keeps the time eaten, so a meal can be logged later", () => {
    const r = validateMeal({ ...base, eatenAt: "2026-11-25T08:15" });
    expect(r.ok && new Date(r.meal.eatenAt).getHours()).toBe(8);
  });
  it("S1-AC9: rejects a meal with no time eaten", () => {
    expect(validateMeal({ ...base, eatenAt: "" }).ok).toBe(false);
  });
});

const meal = (id: string, eatenAt: string, calories: number, protein = 0): Meal => ({
  id, name: id, calories, protein, fats: 0, carbs: 0, eatenAt: new Date(eatenAt).toISOString(), source: "hand",
});
const day = new Date(2026, 10, 25, 20, 0);

describe("Daily totals", () => {
  const meals = [
    meal("lunch", "2026-11-25T12:40", 610, 45),
    meal("breakfast", "2026-11-25T08:15", 320, 20),
    meal("yesterday", "2026-11-24T19:00", 900, 60),
  ];
  it("S1-AC4: adds up calories and each macro for that day only", () => {
    expect(dayTotals(meals, day)).toEqual({ calories: 930, protein: 65, fats: 0, carbs: 0 });
  });
  it("S1-AC4: lists the day's meals oldest first", () => {
    expect(mealsOn(meals, day).map((m) => m.id)).toEqual(["breakfast", "lunch"]);
  });
  it("S1-AC5: shows zero totals when nothing was eaten that day", () => {
    expect(dayTotals([], day).calories).toBe(0);
  });
});

describe("Reading saved meals", () => {
  it("S1-AC5: shows no meals when the saved data is missing or damaged", () => {
    expect(parseMeals(null)).toEqual([]);
    expect(parseMeals("oops")).toEqual([]);
    expect(parseMeals('{"a":1}')).toEqual([]);
  });
  it("S1-AC4: skips damaged meals but keeps good ones", () => {
    const good = meal("ok", "2026-11-25T08:00", 100);
    expect(parseMeals(JSON.stringify([good, { id: 1 }]))).toEqual([good]);
  });
});

describe("meal log helpers", () => {
  const mk = (id: string, eatenAt: string, calories: number): Meal => ({ id, name: id, calories, protein: 1, fats: 2, carbs: 3, eatenAt, source: "hand" });

  it("groups meals by day, newest first, with totals", () => {
    const days = groupByDay([mk("a", "2026-12-10T08:00:00", 300), mk("b", "2026-12-11T12:00:00", 500), mk("c", "2026-12-11T18:00:00", 700)]);
    expect(days.map((d) => d.key)).toEqual(["2026-12-11", "2026-12-10"]);
    expect(days[0].meals.map((m) => m.id)).toEqual(["c", "b"]);
    expect(days[0].totals.calories).toBe(1200);
  });

  it("turns a saved meal into form text and back to the same moment", () => {
    const m = mk("a", "2026-12-10T08:30:00", 300);
    const input = mealToInput(m);
    expect(input.calories).toBe("300");
    const r = validateMeal(input);
    expect(r.ok && r.meal.eatenAt).toBe(new Date(m.eatenAt).toISOString());
  });
});
