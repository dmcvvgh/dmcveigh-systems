"use client";
// Record a weight or body fat measurement and see it on a graph over time (progress_entry table).
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import ProgressChart from "@/components/ProgressChart";
import { dayKey } from "@/lib/meals";
import { changeSince, KIND_INFO, pointsFor, validateEntry, type ProgressKind } from "@/lib/progress";
import { addProgress, useProgress } from "@/lib/useProgress";

const field = "field";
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
    <main className="page space-y-4 pb-8">
      <h1 className="h1">Your progress</h1>

      <div role="tablist" aria-label="What to show" className="grid grid-cols-2 gap-1 rounded-full bg-card p-1">
        {(Object.keys(KIND_INFO) as ProgressKind[]).map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} onClick={() => { setKind(k); setErrors({}); }}
            className={`min-h-11 rounded-full text-sm font-bold ${kind === k ? "bg-accent text-accent-ink" : "text-muted"}`}>
            {KIND_INFO[k].label}
          </button>
        ))}
      </div>

      {!loaded && <p className="text-sm text-muted">Loading...</p>}
      {error && <p role="alert" className="alert">Could not load your measurements. Check your connection and refresh.</p>}

      {loaded && !error && (
        points.length === 0 ? (
          <div className="card text-sm text-muted">
            <p className="font-medium">No {info.label.toLowerCase()} measurements yet.</p>
            <p className="mt-1">Add one below. After two or more you will see a line.</p>
          </div>
        ) : (
          <section aria-label={`${info.label} graph`}>
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">{info.label}</h2>
            <p className="text-6xl font-extrabold tabular-nums tracking-tight">{points[points.length - 1].value}<span className="ml-1 text-xl font-bold text-muted">{info.unit}</span></p>
            {change !== null && (
              <p className="text-sm font-medium text-accent-fg">
                {change === 0 ? "No change" : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} ${info.unit}`} since {points[0].date}
              </p>
            )}
            <ProgressChart points={points} kind={kind} />
            <details className="mt-2 text-sm">
              <summary className="min-h-11 cursor-pointer py-2 font-medium text-accent-fg">Show as table</summary>
              <table className="w-full text-left">
                <thead><tr className="text-muted"><th className="py-1 font-medium">Date</th><th className="py-1 font-medium">{info.label} ({info.unit})</th></tr></thead>
                <tbody>
                  {[...points].reverse().map((p) => (
                    <tr key={p.id} className="border-t border-line"><td className="py-1">{p.date}</td><td className="py-1">{p.value}</td></tr>
                  ))}
                </tbody>
              </table>
            </details>
          </section>
        )
      )}

      <form onSubmit={save} noValidate className="space-y-3 card" aria-label="Add a measurement">
        <h2 className="text-sm font-semibold">Add a {info.label.toLowerCase()} measurement</h2>
        <label className="label">
          {info.label} ({info.unit})
          <input className={field} inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={!!errors.value} />
          {errors.value && <span role="alert" className="mt-1 block text-sm text-danger">{errors.value}</span>}
        </label>
        <label className="label">
          Date
          <input className={field} type="date" value={date ?? defaultDate} max={defaultDate} onChange={(e) => setDate(e.target.value)} />
          {errors.date && <span role="alert" className="mt-1 block text-sm text-danger">{errors.date}</span>}
        </label>
        {saveError && <p role="alert" className="alert">Could not save. Check your connection and try again.</p>}
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? "Saving..." : "Save measurement"}
        </button>
      </form>

      <div className="grid grid-cols-2 gap-2"><Link href="/progress-photos" className="btn-secondary">Progress photos</Link><Link href="/" className="btn-secondary">Back to today</Link></div>
    </main>
  );
}
