import { describe, expect, it } from "vitest";
import { BURNED_ERROR, burnedByDate, EXERCISE_ERROR, parseWorkouts, validateWorkout, type Workout } from "./workouts";

const base = { exercise: "Bench press", weightLb: "135", caloriesBurned: "250", date: "2026-11-25" };

describe("Logging a workout", () => {
  it("S2-AC1: saves the exercise, weight, calories burned and day", () => {
    const r = validateWorkout(base);
    expect(r).toEqual({ ok: true, workout: { date: "2026-11-25", exercise: "Bench press", weightLb: 135, caloriesBurned: 250 } });
  });
  it("S2-AC1: rejects a workout with no exercise name", () => {
    expect(validateWorkout({ ...base, exercise: "  " })).toEqual({ ok: false, errors: { exercise: EXERCISE_ERROR } });
  });
  it("S2-AC1: counts empty weight and calories as 0, for example for a run", () => {
    const r = validateWorkout({ ...base, weightLb: "", caloriesBurned: "" });
    expect(r.ok && r.workout.weightLb + r.workout.caloriesBurned).toBe(0);
  });
  it("S2-AC1: rejects calories or weight that are not numbers", () => {
    const r = validateWorkout({ ...base, caloriesBurned: "lots", weightLb: "-3" });
    expect(!r.ok && r.errors.caloriesBurned).toBe(BURNED_ERROR);
    expect(!r.ok && r.errors.weightLb).toBeTruthy();
  });
  it("S2-AC1: rejects a workout with no day", () => {
    expect(validateWorkout({ ...base, date: "" }).ok).toBe(false);
  });
});

const w = (id: string, date: string, cal: number): Workout => ({ id, date, exercise: id, weightLb: 0, caloriesBurned: cal });

describe("Calories burned per day", () => {
  it("S2-AC4: adds up calories burned from logged workouts for each day", () => {
    expect(burnedByDate([w("a", "2026-11-25", 200), w("b", "2026-11-25", 180), w("c", "2026-11-24", 90)])).toEqual({
      "2026-11-25": 380,
      "2026-11-24": 90,
    });
  });
  it("S2-AC4: has nothing burned from workouts when none are logged", () => {
    expect(burnedByDate([])).toEqual({});
  });
});

describe("Reading saved workouts", () => {
  it("S2-AC1: returns no workouts when the saved data is missing or damaged", () => {
    expect(parseWorkouts(null)).toEqual([]);
    expect(parseWorkouts("nope")).toEqual([]);
  });
  it("S2-AC1: skips damaged workouts but keeps good ones", () => {
    const good = w("ok", "2026-11-25", 100);
    expect(parseWorkouts(JSON.stringify([good, { id: 1 }]))).toEqual([good]);
  });
});
