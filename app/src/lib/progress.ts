// Progress numbers over time (weight, body fat) for the progress graph. Pure functions, easy to test.

export type ProgressKind = "weight" | "body_fat";

export interface ProgressEntry {
  id: string;
  date: string; // yyyy-mm-dd
  kind: ProgressKind;
  value: number;
}

/** The unit comes from the kind, so the database does not store it (third normal form). */
export const KIND_INFO: Record<ProgressKind, { label: string; unit: string; hint: string; min: number; max: number }> = {
  weight: { label: "Weight", unit: "lb", hint: "Enter your weight in pounds, like 175.", min: 50, max: 700 },
  body_fat: { label: "Body fat", unit: "%", hint: "Enter body fat as a percent, like 18.", min: 2, max: 70 },
};

export interface EntryInput { kind: string; value: string; date: string }
export type EntryResult = { ok: true; entry: Omit<ProgressEntry, "id"> } | { ok: false; errors: Record<string, string> };

/** Checks a progress number typed in by the user. `today` is yyyy-mm-dd. */
export function validateEntry(input: EntryInput, today: string): EntryResult {
  const errors: Record<string, string> = {};
  const kind = input.kind === "weight" || input.kind === "body_fat" ? input.kind : null;
  if (!kind) errors.kind = "Choose weight or body fat.";
  const text = input.value.trim();
  const n = Number(text);
  if (kind) {
    const info = KIND_INFO[kind];
    if (text === "" || !Number.isFinite(n) || n < info.min || n > info.max) errors.value = info.hint;
  }
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(input.date) && !Number.isNaN(Date.parse(input.date));
  if (!dateOk) errors.date = "Pick the day of the measurement.";
  else if (input.date > today) errors.date = "Pick today or an earlier day.";
  if (Object.keys(errors).length > 0 || !kind) return { ok: false, errors };
  return { ok: true, entry: { kind, date: input.date, value: Math.round(n * 10) / 10 } };
}

export interface Point { id: string; date: string; t: number; value: number }

/** Entries of one kind, oldest first, with a time in milliseconds for spacing along the x axis. */
export function pointsFor(entries: ProgressEntry[], kind: ProgressKind): Point[] {
  return entries
    .filter((e) => e.kind === kind)
    .map((e) => ({ id: e.id, date: e.date, t: Date.parse(`${e.date}T00:00:00Z`), value: e.value }))
    .sort((a, b) => a.t - b.t);
}

/** Range for the axes, with some air above and below the data. Line charts need not start at zero. */
export function scaleFor(points: Point[]) {
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.15 || 1;
  const yMin = Math.floor(min - pad);
  // Make the range a multiple of 3 so the three gaps between four gridlines are whole numbers.
  const yMax = yMin + Math.ceil((Math.ceil(max + pad) - yMin) / 3) * 3;
  return {
    minT: Math.min(...points.map((p) => p.t)),
    maxT: Math.max(...points.map((p) => p.t)),
    yMin,
    yMax,
  };
}

/** Change from the first to the latest measurement, for the one-line summary. Null with fewer than 2 points. */
export function changeSince(points: Point[]): number | null {
  if (points.length < 2) return null;
  return Math.round((points[points.length - 1].value - points[0].value) * 10) / 10;
}
