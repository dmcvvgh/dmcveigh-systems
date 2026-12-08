import { describe, expect, it } from "vitest";
import { changeSince, pointsFor, scaleFor, validateEntry, type ProgressEntry } from "./progress";

const today = "2026-12-03";

describe("validateEntry", () => {
  it("accepts a weight and rounds to one decimal", () => {
    expect(validateEntry({ kind: "weight", value: "175.46", date: "2026-12-01" }, today)).toEqual({
      ok: true,
      entry: { kind: "weight", value: 175.5, date: "2026-12-01" },
    });
  });
  it("rejects a missing or silly value with a hint", () => {
    for (const value of ["", "abc", "-5", "5", "9999"]) {
      const r = validateEntry({ kind: "weight", value, date: today }, today);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.value).toMatch(/pounds/);
    }
  });
  it("uses percent hints and ranges for body fat", () => {
    const bad = validateEntry({ kind: "body_fat", value: "150", date: today }, today);
    expect(bad.ok === false && bad.errors.value).toMatch(/percent/);
    expect(validateEntry({ kind: "body_fat", value: "18", date: today }, today).ok).toBe(true);
  });
  it("rejects a bad kind, a bad date, and a future date", () => {
    const r = validateEntry({ kind: "height", value: "70", date: "nope" }, today);
    expect(r.ok === false && Object.keys(r.errors).sort()).toEqual(["date", "kind"]);
    const future = validateEntry({ kind: "weight", value: "175", date: "2026-12-04" }, today);
    expect(future.ok === false && future.errors.date).toMatch(/earlier/);
  });
});

const entries: ProgressEntry[] = [
  { id: "c", date: "2026-12-03", kind: "weight", value: 175.4 },
  { id: "a", date: "2026-11-19", kind: "weight", value: 181 },
  { id: "x", date: "2026-11-19", kind: "body_fat", value: 19.5 },
  { id: "b", date: "2026-11-26", kind: "weight", value: 178.2 },
];

describe("pointsFor, scaleFor, changeSince", () => {
  it("picks one kind, oldest first", () => {
    expect(pointsFor(entries, "weight").map((p) => p.id)).toEqual(["a", "b", "c"]);
  });
  it("pads the range around the data", () => {
    const s = scaleFor(pointsFor(entries, "weight"));
    expect(s.yMin).toBeLessThan(175.4);
    expect(s.yMax).toBeGreaterThan(181);
    expect(s.minT).toBeLessThan(s.maxT);
  });
  it("makes gridline values whole numbers", () => {
    const s = scaleFor(pointsFor(entries, "weight"));
    expect((s.yMax - s.yMin) % 3).toBe(0);
  });
  it("still gives a range for a single point", () => {
    const s = scaleFor(pointsFor(entries, "body_fat"));
    expect(s.yMax - s.yMin).toBeGreaterThan(0);
  });
  it("reports the change, or null with one point", () => {
    expect(changeSince(pointsFor(entries, "weight"))).toBe(-5.6);
    expect(changeSince(pointsFor(entries, "body_fat"))).toBeNull();
  });
});
