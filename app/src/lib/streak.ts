// How many days in a row you have logged at least one meal. Today not logged yet does not break
// the streak: counting starts from yesterday until you log something.
import { dayKey, type Meal } from "./meals";

export function logStreak(meals: Meal[], today: Date): number {
  const days = new Set(meals.map((m) => dayKey(new Date(m.eatenAt))));
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
