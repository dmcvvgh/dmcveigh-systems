import { describe, expect, it } from "vitest";
import { entryToRow, mealToRow, rowToEntry, rowsToProfile, rowToMeal, rowToWorkout, trainingDayRows, workoutToRow } from "./dbMap";

const today = new Date(2026, 11, 3);

describe("rowsToProfile", () => {
  it("builds a profile, working out age from the birth date", () => {
    const p = rowsToProfile(
      { sex: "male", birth_date: "2004-03-14", height_in: 70, weight_lb: 175, training_intensity: "moderate" },
      { direction: "cut", target_amount_lb: 10, target_date: "2027-02-09" },
      trainingDayRows([1, 3, 5]),
      today,
    );
    expect(p?.biometrics.age).toBe(22);
    expect(p?.heavyDays).toEqual([1, 3, 5]);
    expect(p?.goal).toEqual({ direction: "cut", amountLb: 10, targetDate: "2027-02-09" });
  });
  it("returns null for an unusable birth date", () => {
    const p = rowsToProfile(
      { sex: "male", birth_date: "", height_in: 70, weight_lb: 175, training_intensity: "moderate" },
      { direction: "cut", target_amount_lb: 10, target_date: "2027-02-09" },
      [],
      today,
    );
    expect(p).toBeNull();
  });
});

describe("trainingDayRows", () => {
  it("writes all seven days, heavy or rest", () => {
    const rows = trainingDayRows([0, 6]);
    expect(rows).toHaveLength(7);
    expect(rows.filter((r) => r.kind === "heavy").map((r) => r.weekday)).toEqual([0, 6]);
  });
});

describe("meal and workout rows", () => {
  it("round-trips a meal", () => {
    const row = { id: "m1", ...mealToRow({ name: "Oats", calories: 380, protein: 12, fats: 7, carbs: 68, eatenAt: "2026-12-01T10:00:00.000Z", source: "hand" }) };
    expect(rowToMeal(row)).toEqual({ id: "m1", name: "Oats", calories: 380, protein: 12, fats: 7, carbs: 68, eatenAt: "2026-12-01T10:00:00.000Z", source: "hand" });
  });
  it("rounds calories to a whole number for the integer column", () => {
    expect(mealToRow({ name: "x", calories: 380.6, protein: 0, fats: 0, carbs: 0, eatenAt: "2026-12-01T10:00:00.000Z", source: "hand" }).calories).toBe(381);
  });
  it("round-trips a workout", () => {
    const row = { id: "w1", ...workoutToRow({ date: "2026-12-01", exercise: "Squat", weightLb: 225, caloriesBurned: 180 }) };
    expect(rowToWorkout(row)).toEqual({ id: "w1", date: "2026-12-01", exercise: "Squat", weightLb: 225, caloriesBurned: 180 });
  });
});

describe("progress entry rows", () => {
  it("round-trips an entry (numeric values may arrive as strings)", () => {
    const row = { id: "p1", ...entryToRow({ date: "2026-12-01", kind: "weight", value: 175.4 }) };
    expect(rowToEntry({ ...row, value: "175.4" as unknown as number })).toEqual({ id: "p1", date: "2026-12-01", kind: "weight", value: 175.4 });
  });
});
