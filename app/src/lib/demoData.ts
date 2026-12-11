// Practice data for demos: a profile, a goal, two weeks of meals and workouts, and a few weigh-ins.
// Everything here is made up. buildDemoData is pure (no network) so it can be tested; loadDemoData
// writes it to the signed-in user's own rows.
import { dayKey, type Meal } from "./meals";
import type { Profile } from "./profile";
import type { ProgressEntry } from "./progress";
import type { Workout } from "./workouts";

export interface DemoData {
  profile: Profile;
  meals: Omit<Meal, "id">[];
  workouts: Omit<Workout, "id">[];
  progress: Omit<ProgressEntry, "id">[];
}

const DAYS = 14;

// [name, calories, protein, fats, carbs, hour]
const DAY_MEALS: [string, number, number, number, number, number][][] = [
  [["Oatmeal with banana", 380, 12, 7, 68, 8], ["Chicken burrito bowl", 720, 48, 22, 74, 13], ["Salmon, rice and greens", 640, 42, 24, 58, 19]],
  [["Greek yogurt and berries", 260, 22, 4, 34, 8], ["Turkey sandwich", 520, 34, 14, 58, 12], ["Beef stir fry with noodles", 710, 45, 25, 72, 19]],
  [["Eggs and toast", 420, 24, 18, 36, 8], ["Poke bowl", 600, 38, 16, 72, 13], ["Protein shake", 220, 30, 4, 12, 16], ["Pasta with meat sauce", 780, 38, 24, 98, 19]],
];

function isoDay(today: Date, daysAgo: number): string {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo);
  return dayKey(d);
}

export function buildDemoData(today: Date): DemoData {
  const meals: DemoData["meals"] = [];
  const workouts: DemoData["workouts"] = [];
  for (let ago = 0; ago < DAYS; ago++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago);
    DAY_MEALS[ago % DAY_MEALS.length].forEach(([name, calories, protein, fats, carbs, hour], i) => {
      const eaten = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour);
      if (ago === 0 && eaten > today) return; // nothing "eaten" in the future
      meals.push({ name, calories, protein, fats, carbs, eatenAt: eaten.toISOString(), source: i % 2 === 0 ? "hand" : "photo" });
    });
    const weekday = day.getDay();
    if (weekday === 1 || weekday === 3 || weekday === 5) {
      const date = dayKey(day);
      workouts.push({ date, exercise: weekday === 1 ? "Bench press" : weekday === 3 ? "Back squat" : "Deadlift", weightLb: weekday === 1 ? 155 : weekday === 3 ? 205 : 225, caloriesBurned: 280 });
      workouts.push({ date, exercise: "Treadmill run", weightLb: 0, caloriesBurned: 220 });
    }
  }
  const progress: DemoData["progress"] = [
    { date: isoDay(today, 28), kind: "weight", value: 178.4 },
    { date: isoDay(today, 21), kind: "weight", value: 177.2 },
    { date: isoDay(today, 14), kind: "weight", value: 176.5 },
    { date: isoDay(today, 7), kind: "weight", value: 175.6 },
    { date: isoDay(today, 0), kind: "weight", value: 174.9 },
    { date: isoDay(today, 28), kind: "body_fat", value: 17.8 },
    { date: isoDay(today, 14), kind: "body_fat", value: 17.1 },
    { date: isoDay(today, 0), kind: "body_fat", value: 16.5 },
  ];
  const target = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 56);
  const profile: Profile = {
    birthDate: "2004-03-14",
    biometrics: { sex: "male", age: 22, heightIn: 70, weightLb: 175, intensity: "moderate" },
    goal: { direction: "cut", amountLb: 8, targetDate: dayKey(target) },
    heavyDays: [1, 3, 5],
  };
  return { profile, meals, workouts, progress };
}
