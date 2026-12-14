"use client";
// Workout log: every workout you have logged, by day. Tap one to change it or delete it.
import Link from "next/link";
import { useState } from "react";
import { deleteWorkout, updateWorkout, useWorkouts } from "@/lib/useWorkouts";
import { groupWorkoutsByDay, validateWorkout, workoutToInput, type Workout } from "@/lib/workouts";

const dayLabel = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

export default function WorkoutLog() {
  const { loaded, error, workouts } = useWorkouts();
  const [open, setOpen] = useState<Workout | null>(null);

  if (!loaded) return <p className="text-sm text-muted">Loading your workouts...</p>;
  if (error) return <p role="alert" className="alert">Could not load your workouts. Check your connection and try again.</p>;
  if (workouts.length === 0) {
    return (
      <section className="card space-y-3 text-center">
        <p className="font-bold">No workouts logged yet</p>
        <p className="text-sm text-muted">Workouts you log will show up here, and you can edit them.</p>
        <Link href="/log-workout" className="btn-primary">Log a workout</Link>
      </section>
    );
  }

  return (
    <section aria-label="Workout log" className="space-y-4">
      <Link href="/log-workout" className="btn-secondary w-full">Log a workout</Link>
      {groupWorkoutsByDay(workouts).map((day) => (
        <div key={day.date} className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-extrabold">{dayLabel(day.date)}</h2>
            <small className="text-muted">{Math.round(day.burned).toLocaleString("en-US")} kcal burned</small>
          </div>
          <ul className="space-y-2">
            {day.workouts.map((w) => (
              <li key={w.id}>
                <button type="button" onClick={() => setOpen(w)} className="press card flex w-full items-center justify-between gap-3 !p-3 text-left">
                  <span className="min-w-0">
                    <b className="block truncate">{w.exercise}</b>
                    <small className="text-muted">{w.weightLb > 0 ? `${w.weightLb} lb` : "No weights"}</small>
                  </span>
                  <b className="shrink-0 tabular-nums">{Math.round(w.caloriesBurned)}<small className="font-normal text-muted"> kcal</small></b>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {open && <WorkoutSheet key={open.id} workout={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function WorkoutSheet({ workout, onClose }: { workout: Workout; onClose: () => void }) {
  const [form, setForm] = useState(() => workoutToInput(workout));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = validateWorkout(form);
    if (!r.ok) { setErrors(r.errors); return; }
    setErrors({}); setBusy(true);
    if (await updateWorkout(workout.id, r.workout)) onClose();
    else { setFailed("Could not save. Check your connection and try again."); setBusy(false); }
  }

  async function remove() {
    setBusy(true);
    if (await deleteWorkout(workout.id)) onClose();
    else { setFailed("Could not delete. Check your connection and try again."); setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/60" onClick={onClose}>
      <form role="dialog" aria-modal="true" aria-label={`Edit ${workout.exercise}`} noValidate onSubmit={save} onClick={(e) => e.stopPropagation()}
        className="rise mx-auto max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-3xl bg-card p-5 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Edit workout</h2>
          <button type="button" className="btn-secondary min-h-11" onClick={onClose}>Close</button>
        </div>
        <label className="label">
          Exercise
          <input className="field" value={form.exercise} onChange={set("exercise")} aria-invalid={!!errors.exercise} />
          {errors.exercise && <span role="alert" className="mt-1 block text-sm text-danger">{errors.exercise}</span>}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="label">
            Weight (lb)
            <input className="field" inputMode="decimal" value={form.weightLb} onChange={set("weightLb")} aria-invalid={!!errors.weightLb} />
            {errors.weightLb && <span role="alert" className="mt-1 block text-xs text-danger">{errors.weightLb}</span>}
          </label>
          <label className="label">
            Calories burned
            <input className="field" inputMode="decimal" value={form.caloriesBurned} onChange={set("caloriesBurned")} aria-invalid={!!errors.caloriesBurned} />
            {errors.caloriesBurned && <span role="alert" className="mt-1 block text-xs text-danger">{errors.caloriesBurned}</span>}
          </label>
        </div>
        <label className="label">
          Day
          <input className="field" type="date" value={form.date} onChange={set("date")} />
          {errors.date && <span role="alert" className="mt-1 block text-sm text-danger">{errors.date}</span>}
        </label>
        {failed && <p role="alert" className="alert">{failed}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">Save changes</button>
        {confirming ? (
          <div className="space-y-2 rounded-2xl bg-card2 p-3">
            <p className="text-sm font-semibold">Delete this workout? It can&apos;t be undone.</p>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary flex-1" onClick={() => setConfirming(false)}>Keep it</button>
              <button type="button" disabled={busy} className="btn-danger flex-1" onClick={remove}>Delete workout</button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn-secondary w-full text-danger" onClick={() => setConfirming(true)}>Delete workout</button>
        )}
      </form>
    </div>
  );
}
