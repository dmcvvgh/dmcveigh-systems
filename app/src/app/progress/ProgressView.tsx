"use client";
// Record a weight or body fat measurement and see it on a graph over time (progress_entry table).
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import ProgressChart from "@/components/ProgressChart";
import { dayKey } from "@/lib/meals";
import { changeSince, KIND_INFO, pointsFor, validateEntry, type ProgressKind } from "@/lib/progress";
import { addProgress, useProgress } from "@/lib/useProgress";

const field = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base";
const today = () => dayKey(new Date());

export default function ProgressView() {
  const { loaded, error, entries } = useProgress();
  const defaultDate = useSyncExternalStore(() => () => {}, today, () => "");
  const [kind, setKind] = useState<ProgressKind>("weight");
  const [value, setValue] = useState("");
  const [date, setDate] = useState<string | null>(null); // null = still today
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState(false);
  const [saving, setSaving] = useState(false);

  const info = KIND_INFO[kind];
  const points = pointsFor(entries, kind);
  const change = changeSince(points);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const result = validateEntry({ kind, value, date: date ?? defaultDate }, today());
    if (!result.ok) { setErrors(result.errors); return; }
    setErrors({});
    setSaveError(false);
    setSaving(true);
    const ok = await addProgress(result.entry);
    setSaving(false);
    if (ok) setValue("");
    else setSaveError(true);
  }

  return (
    <main className="mx-auto max-w-sm space-y-4 p-4 pb-8">
      <h1 className="text-xl font-semibold">Your progress</h1>

      <div role="tablist" aria-label="What to show" className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
        {(Object.keys(KIND_INFO) as ProgressKind[]).map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} onClick={() => { setKind(k); setErrors({}); }}
            className={`min-h-11 rounded-lg text-sm font-semibold ${kind === k ? "bg-white shadow" : "text-gray-600"}`}>
            {KIND_INFO[k].label}
          </button>
        ))}
      </div>

      {!loaded && <p className="text-sm text-gray-600">Loading...</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">Could not load your measurements. Check your connection and refresh.</p>}

      {loaded && !error && (
        points.length === 0 ? (
          <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
            <p className="font-medium">No {info.label.toLowerCase()} measurements yet.</p>
            <p className="mt-1">Add one below. After two or more you will see a line.</p>
          </div>
        ) : (
          <section aria-label={`${info.label} graph`}>
            <h2 className="text-base font-semibold">{info.label} ({info.unit})</h2>
            {change !== null && (
              <p className="text-sm text-gray-600">
                {change === 0 ? "No change" : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} ${info.unit}`} since {points[0].date}
              </p>
            )}
            <ProgressChart points={points} kind={kind} />
            <details className="mt-2 text-sm">
              <summary className="min-h-11 cursor-pointer py-2 font-medium text-green-800">Show as table</summary>
              <table className="w-full text-left">
                <thead><tr className="text-gray-600"><th className="py-1 font-medium">Date</th><th className="py-1 font-medium">{info.label} ({info.unit})</th></tr></thead>
                <tbody>
                  {[...points].reverse().map((p) => (
                    <tr key={p.id} className="border-t border-gray-100"><td className="py-1">{p.date}</td><td className="py-1">{p.value}</td></tr>
                  ))}
                </tbody>
              </table>
            </details>
          </section>
        )
      )}

      <form onSubmit={save} noValidate className="space-y-3 rounded-xl bg-gray-50 p-3" aria-label="Add a measurement">
        <h2 className="text-sm font-semibold">Add a {info.label.toLowerCase()} measurement</h2>
        <label className="block text-sm font-medium">
          {info.label} ({info.unit})
          <input className={field} inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={!!errors.value} />
          {errors.value && <span role="alert" className="mt-1 block text-sm text-red-700">{errors.value}</span>}
        </label>
        <label className="block text-sm font-medium">
          Date
          <input className={field} type="date" value={date ?? defaultDate} max={defaultDate} onChange={(e) => setDate(e.target.value)} />
          {errors.date && <span role="alert" className="mt-1 block text-sm text-red-700">{errors.date}</span>}
        </label>
        {saveError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">Could not save. Check your connection and try again.</p>}
        <button type="submit" disabled={saving} className="min-h-12 w-full rounded-xl bg-green-700 font-semibold text-white disabled:opacity-60">
          {saving ? "Saving..." : "Save measurement"}
        </button>
      </form>

      <Link href="/" className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-gray-200 font-semibold">Back to today</Link>
    </main>
  );
}
