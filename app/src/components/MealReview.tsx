"use client";
// The "Is this right?" list: edit, remove, or add food rows, set the time, then confirm (S1-AC2).
// Shared by the photo flow and the "Describe a meal" flow. Estimated rows are highlighted.
import Link from "next/link";
import { emptyRow, type Row } from "@/lib/mealRows";

const field = "field";
const primary = "btn-primary flex-1";
const secondary = "btn-secondary flex-1";

interface Props {
  rows: Row[];
  onRowsChange: (update: (rows: Row[]) => Row[]) => void;
  rowErrors: Record<number, string>;
  timeValue: string;
  onTimeChange: (value: string) => void;
  formError: string | null;
  onConfirm: () => void;
}

export default function MealReview({ rows, onRowsChange, rowErrors, timeValue, onTimeChange, formError, onConfirm }: Props) {
  const edit = (i: number, key: keyof Row, value: string) =>
    onRowsChange((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: value } : row)));

  return (
    <>
      {rows.map((row, i) => (
        <div key={i} className={`space-y-1 rounded-3xl bg-card p-2 ${row.estimated ? "border-warn bg-warn-soft" : ""}`}>
          {row.estimated && <p className="text-xs font-medium text-warn">{row.note ?? "Estimated, please check"}</p>}
          <input className={field} aria-label={`Food ${i + 1} name`} value={row.name} onChange={(e) => edit(i, "name", e.target.value)} />
          <div className="grid grid-cols-4 gap-1">
            {(["calories", "protein", "fats", "carbs"] as const).map((k) => (
              <label key={k} className="text-xs text-muted">
                {k === "calories" ? "kcal" : `${k} g`}
                <input className={field} inputMode="decimal" aria-label={`Food ${i + 1} ${k}`} value={row[k]} onChange={(e) => edit(i, k, e.target.value)} />
              </label>
            ))}
          </div>
          {rowErrors[i] && <p role="alert" className="text-sm text-danger">{rowErrors[i]}</p>}
          <button type="button" className="text-sm text-danger underline" onClick={() => onRowsChange((r) => r.filter((_, idx) => idx !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="text-sm text-accent-fg underline" onClick={() => onRowsChange((r) => [...r, emptyRow()])}>+ Add an item</button>
      <label className="label">
        When did you eat it?
        <input className={`${field} mt-1`} type="datetime-local" value={timeValue} onChange={(e) => onTimeChange(e.target.value)} />
      </label>
      {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
      <div className="flex gap-2">
        <Link href="/" className={secondary}>Cancel</Link>
        <button type="button" className={primary} onClick={onConfirm}>Confirm meal</button>
      </div>
    </>
  );
}
