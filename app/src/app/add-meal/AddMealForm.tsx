"use client";
// Add a meal by hand: S1-AC4 (time and totals), AC8 (Cancel), AC9 (by hand, any time), AC10 (error).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { nowForInput, validateMeal } from "@/lib/meals";
import { addMeal } from "@/lib/useMeals";
import FoodLookup from "./FoodLookup";

const field = "field";

export default function AddMealForm() {
  const router = useRouter();
  // "Now" is read only in the browser (empty while the page is built on the server).
  const defaultTime = useSyncExternalStore(() => () => {}, nowForInput, () => "");
  const [form, setForm] = useState({ name: "", calories: "", protein: "", fats: "", carbs: "" });
  const [eatenAt, setEatenAt] = useState<string | null>(null); // null = still the default (now)
  const timeValue = eatenAt ?? defaultTime;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const result = validateMeal({ ...form, eatenAt: timeValue });
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (await addMeal({ ...result.meal, source: "hand" })) router.push("/");
    else setSaveError(true);
  }

  return (
    <form onSubmit={save} noValidate className="page space-y-4">
      <h1 className="h1">Add a meal by hand</h1>
      <FoodLookup
        onPick={(f) => setForm({ name: f.name, calories: String(f.calories), protein: String(f.protein), fats: String(f.fats), carbs: String(f.carbs) })}
      />
      <label className="label">
        What did you eat?
        <input className={field} value={form.name} onChange={set("name")} placeholder="Chicken rice bowl" />
      </label>
      <label className="label">
        Calories
        <input className={field} inputMode="decimal" value={form.calories} onChange={set("calories")} aria-invalid={!!errors.calories} />
        {errors.calories && <span role="alert" className="mt-1 block text-sm text-danger">{errors.calories}</span>}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {(["protein", "fats", "carbs"] as const).map((k) => (
          <label key={k} className="label capitalize">
            {k} (g)
            <input className={field} inputMode="decimal" value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} />
            {errors[k] && <span role="alert" className="mt-1 block text-xs text-danger">{errors[k]}</span>}
          </label>
        ))}
      </div>
      <label className="label">
        When did you eat it?
        <input className={field} type="datetime-local" value={timeValue} onChange={(e) => setEatenAt(e.target.value)} />
        {errors.eatenAt && <span role="alert" className="mt-1 block text-sm text-danger">{errors.eatenAt}</span>}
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
          Save meal
        </button>
      </div>
    </form>
  );
}
