// Converts between the app's shapes and database rows (architecture/schema.sql).
// Pure functions with no network, so they are easy to test.
import { ageFromBirthDate } from "./age";
import type { Direction, Intensity, Sex } from "./budget";
import type { Meal } from "./meals";
import type { ProgressEntry, ProgressKind } from "./progress";
import type { Profile } from "./profile";
import type { Workout } from "./workouts";

export interface ProfileRow { sex: Sex; birth_date: string; height_in: number; weight_lb: number; training_intensity: Intensity }
export interface GoalRow { direction: Direction; target_amount_lb: number; target_date: string }
export interface TrainingDayRow { weekday: number; kind: "heavy" | "rest" }
export interface MealRow { id: string; name: string; calories: number; protein_g: number; fats_g: number; carbs_g: number; eaten_at: string; source: "hand" | "photo" }
export interface WorkoutRow { id: string; performed_on: string; exercise: string; weight_lifted_lb: number; calories_burned: number }

/** Builds the app's Profile from the three tables that hold it. Null if age cannot be worked out. */
export function rowsToProfile(p: ProfileRow, g: GoalRow, days: TrainingDayRow[], today: Date): Profile | null {
  const age = ageFromBirthDate(p.birth_date, today);
  if (age === undefined) return null;
  return {
    birthDate: p.birth_date,
    biometrics: { sex: p.sex, age, heightIn: Number(p.height_in), weightLb: Number(p.weight_lb), intensity: p.training_intensity },
    goal: { direction: g.direction, amountLb: Number(g.target_amount_lb), targetDate: g.target_date },
    heavyDays: days.filter((d) => d.kind === "heavy").map((d) => d.weekday).sort((a, b) => a - b),
  };
}

/** One row for each weekday, so a day switched from heavy to rest is saved too. */
export function trainingDayRows(heavyDays: number[]): TrainingDayRow[] {
  return [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, kind: heavyDays.includes(weekday) ? "heavy" : "rest" }));
}

export function rowToMeal(r: MealRow): Meal {
  return { id: r.id, name: r.name, calories: Number(r.calories), protein: Number(r.protein_g), fats: Number(r.fats_g), carbs: Number(r.carbs_g), eatenAt: r.eaten_at, source: r.source };
}

export function mealToRow(m: Omit<Meal, "id">) {
  return { name: m.name, calories: Math.round(m.calories), protein_g: m.protein, fats_g: m.fats, carbs_g: m.carbs, eaten_at: m.eatenAt, source: m.source };
}

export function rowToWorkout(r: WorkoutRow): Workout {
  return { id: r.id, date: r.performed_on, exercise: r.exercise, weightLb: Number(r.weight_lifted_lb), caloriesBurned: Number(r.calories_burned) };
}

export function workoutToRow(w: Omit<Workout, "id">) {
  return { performed_on: w.date, exercise: w.exercise, weight_lifted_lb: w.weightLb, calories_burned: Math.round(w.caloriesBurned) };
}

export interface ProgressRow { id: string; recorded_on: string; kind: ProgressKind; value: number }

export function rowToEntry(r: ProgressRow): ProgressEntry {
  return { id: r.id, date: r.recorded_on, kind: r.kind, value: Number(r.value) };
}

export function entryToRow(e: Omit<ProgressEntry, "id">) {
  return { recorded_on: e.date, kind: e.kind, value: e.value };
}
