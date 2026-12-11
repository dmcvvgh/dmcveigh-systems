"use client";
// Meal log: every meal you have logged, by day. Tap one to see it, change it, or delete it.
import Link from "next/link";
import { useState } from "react";
import { groupByDay, mealToInput, validateMeal, type Meal } from "@/lib/meals";
import { deleteMeal, updateMeal, useMeals } from "@/lib/useMeals";

const dayLabel = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export default function MealLog() {
  const { loaded, error, meals } = useMeals();
  const [open, setOpen] = useState<Meal | null>(null);

  if (!loaded) return <p className="text-sm text-muted">Loading your meals...</p>;
  if (error) return <p role="alert" className="alert">Could not load your meals. Check your connection and try again.</p>;
  if (meals.length === 0) {
    return (
      <section className="card space-y-3 text-center">
        <p className="font-bold">No meals logged yet</p>
        <p className="text-sm text-muted">Meals you log will show up here, and you can edit them.</p>
        <Link href="/add-meal" className="btn-primary">Log a meal</Link>
      </section>
    );
  }

  return (
    <section aria-label="Meal log" className="space-y-4">
      {groupByDay(meals).map((day) => (
        <div key={day.key} className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-extrabold">{dayLabel(day.date)}</h2>
            <small className="text-muted">{Math.round(day.totals.calories).toLocaleString("en-US")} kcal</small>
          </div>
          <ul className="space-y-2">
            {day.meals.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setOpen(m)} className="press card flex w-full items-center justify-between gap-3 !p-3 text-left">
                  <span className="min-w-0">
                    <b className="block truncate">{m.name}</b>
                    <small className="text-muted">{timeLabel(m.eatenAt)} · {m.protein} P · {m.carbs} C · {m.fats} F</small>
                  </span>
                  <b className="shrink-0 tabular-nums">{Math.round(m.calories)}<small className="font-normal text-muted"> kcal</small></b>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {open && <MealSheet key={open.id} meal={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function MealSheet({ meal, onClose }: { meal: Meal; onClose: () => void }) {
  const [form, setForm] = useState(() => mealToInput(meal));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = validateMeal(form);
    if (!r.ok) { setErrors(r.errors); return; }
    setErrors({}); setBusy(true);
    if (await updateMeal(meal.id, r.meal)) onClose();
    else { setFailed("Could not save. Check your connection and try again."); setBusy(false); }
  }

  async function remove() {
    setBusy(true);
    if (await deleteMeal(meal.id)) onClose();
    else { setFailed("Could not delete. Check your connection and try again."); setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/60" onClick={onClose}>
      <form role="dialog" aria-modal="true" aria-label={`Edit ${meal.name}`} noValidate onSubmit={save} onClick={(e) => e.stopPropagation()}
        className="rise mx-auto max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-3xl bg-card p-5 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Edit meal</h2>
          <button type="button" className="btn-secondary min-h-11" onClick={onClose}>Close</button>
        </div>
        {meal.source === "photo" && <p className="text-sm text-muted">Logged from a photo. Estimates can be off, so fix anything that looks wrong.</p>}
        <label className="label">
          What did you eat?
          <input className="field" value={form.name} onChange={set("name")} />
        </label>
        <label className="label">
          Calories
          <input className="field" inputMode="decimal" value={form.calories} onChange={set("calories")} aria-invalid={!!errors.calories} />
          {errors.calories && <span role="alert" className="mt-1 block text-sm text-danger">{errors.calories}</span>}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(["protein", "fats", "carbs"] as const).map((k) => (
            <label key={k} className="label capitalize">
              {k} (g)
              <input className="field" inputMode="decimal" value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} />
              {errors[k] && <span role="alert" className="mt-1 block text-xs text-danger">{errors[k]}</span>}
            </label>
          ))}
        </div>
        <label className="label">
          When did you eat it?
          <input className="field" type="datetime-local" value={form.eatenAt} onChange={set("eatenAt")} />
          {errors.eatenAt && <span role="alert" className="mt-1 block text-sm text-danger">{errors.eatenAt}</span>}
        </label>
        {failed && <p role="alert" className="alert">{failed}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">Save changes</button>
        {confirming ? (
          <div className="space-y-2 rounded-2xl bg-card2 p-3">
            <p className="text-sm font-semibold">Delete this meal? It will come off your day&apos;s totals and can&apos;t be undone.</p>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary flex-1" onClick={() => setConfirming(false)}>Keep it</button>
              <button type="button" disabled={busy} className="btn-danger flex-1" onClick={remove}>Delete meal</button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn-secondary w-full text-danger" onClick={() => setConfirming(true)}>Delete meal</button>
        )}
      </form>
    </div>
  );
}
