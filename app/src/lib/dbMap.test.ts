import { describe, expect, it } from "vitest";
import { entryToRow, mealToRow, rowToEntry, rowsToProfile, rowToMeal, rowToWorkout, trainingDayRows, workoutToRow } from "./dbMap";

const today = new Date(2026, 11, 3);

describe("Reading a profile from the database", () => {
  it("S3-AC1: reads back sex, height, weight and intensity, and works out age from the birth date", () => {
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
  it("S3-AC2: treats a profile with an unusable birth date as incomplete", () => {
    const p = rowsToProfile(
      { sex: "male", birth_date: "", height_in: 70, weight_lb: 175, training_intensity: "moderate" },
      { direction: "cut", target_amount_lb: 10, target_date: "2027-02-09" },
      [],
      today,
    );
    expect(p).toBeNull();
  });
});

describe("Saving training days to the database", () => {
  it("S3-AC8: saves all seven days as heavy or rest", () => {
    const rows = trainingDayRows([0, 6]);
    expect(rows).toHaveLength(7);
    expect(rows.filter((r) => r.kind === "heavy").map((r) => r.weekday)).toEqual([0, 6]);
  });
});

describe("Saving meals and workouts to the database", () => {
  it("S1-AC4: a saved meal reads back the same, with its time eaten", () => {
    const row = { id: "m1", ...mealToRow({ name: "Oats", calories: 380, protein: 12, fats: 7, carbs: 68, eatenAt: "2026-12-01T10:00:00.000Z", source: "hand" }) };
    expect(rowToMeal(row)).toEqual({ id: "m1", name: "Oats", calories: 380, protein: 12, fats: 7, carbs: 68, eatenAt: "2026-12-01T10:00:00.000Z", source: "hand" });
  });
  it("S1-AC4: rounds a meal's calories to a whole number before saving", () => {
    expect(mealToRow({ name: "x", calories: 380.6, protein: 0, fats: 0, carbs: 0, eatenAt: "2026-12-01T10:00:00.000Z", source: "hand" }).calories).toBe(381);
  });
  it("S2-AC1: a saved workout reads back the same", () => {
    const row = { id: "w1", ...workoutToRow({ date: "2026-12-01", exercise: "Squat", weightLb: 225, caloriesBurned: 180 }) };
    expect(rowToWorkout(row)).toEqual({ id: "w1", date: "2026-12-01", exercise: "Squat", weightLb: 225, caloriesBurned: 180 });
  });
});

describe("Saving progress numbers to the database", () => {
  it("Later-AC6: a saved progress number reads back as a number, even if the database sends text", () => {
    const row = { id: "p1", ...entryToRow({ date: "2026-12-01", kind: "weight", value: 175.4 }) };
    expect(rowToEntry({ ...row, value: "175.4" as unknown as number })).toEqual({ id: "p1", date: "2026-12-01", kind: "weight", value: 175.4 });
  });
});
