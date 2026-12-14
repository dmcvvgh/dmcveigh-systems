"use client";
// Log a workout by hand: S2-AC1. Calories burned are typed in (no health-app sync in v1).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { dayKey } from "@/lib/meals";
import { addWorkout } from "@/lib/useWorkouts";
import { validateWorkout } from "@/lib/workouts";

const field = "field";
const today = () => dayKey(new Date());

export default function WorkoutForm() {
  const router = useRouter();
  // "Today" is read only in the browser (empty while the page is built on the server).
  const defaultDay = useSyncExternalStore(() => () => {}, today, () => "");
  // The "Workout ideas" page can open this form with an exercise already filled in (?exercise=...).
  const fromIdeas = useSyncExternalStore(() => () => {}, () => new URLSearchParams(window.location.search).get("exercise") ?? "", () => "");
  const [form, setForm] = useState({ exercise: null as string | null, weightLb: "", caloriesBurned: "" }); // null = still the one from Workout ideas
  const exercise = form.exercise ?? fromIdeas;
  const [date, setDate] = useState<string | null>(null); // null = still the default (today)
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState(false);
  const dateValue = date ?? defaultDay;

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const result = validateWorkout({ ...form, exercise, date: dateValue });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (await addWorkout(result.workout)) router.push("/");
    else setSaveError(true);
  }

  return (
    <form onSubmit={save} noValidate className="page space-y-4">
      <h1 className="h1">Log a workout</h1>
      <Link href="/workouts" className="btn-secondary w-full">Need ideas? Browse workouts</Link>
      <label className="label">
        Exercise
        <input className={field} value={exercise} onChange={set("exercise")} placeholder="Bench press" aria-invalid={!!errors.exercise} />
        {errors.exercise && <span role="alert" className="mt-1 block text-sm text-danger">{errors.exercise}</span>}
      </label>
      <label className="label">
        Weight lifted (pounds, leave empty if none)
        <input className={field} inputMode="decimal" value={form.weightLb} onChange={set("weightLb")} aria-invalid={!!errors.weightLb} />
        {errors.weightLb && <span role="alert" className="mt-1 block text-sm text-danger">{errors.weightLb}</span>}
      </label>
      <label className="label">
        Calories burned
        <input className={field} inputMode="decimal" value={form.caloriesBurned} onChange={set("caloriesBurned")} aria-invalid={!!errors.caloriesBurned} />
        {errors.caloriesBurned && <span role="alert" className="mt-1 block text-sm text-danger">{errors.caloriesBurned}</span>}
      </label>
      <label className="label">
        Day
        <input className={field} type="date" value={dateValue} onChange={(e) => setDate(e.target.value)} />
        {errors.date && <span role="alert" className="mt-1 block text-sm text-danger">{errors.date}</span>}
      </label>
      {saveError && (
        <p role="alert" className="alert">
          Could not save. Check your connection and try again.
        </p>
      )}
      <div className="flex gap-2">
        <Link href="/" className="btn-secondary flex-1">
          Cancel
        </Link>
        <button type="submit" className="btn-primary flex-1">
          Save workout
        </button>
      </div>
    </form>
  );
}
