import { describe, expect, it } from "vitest";
import { changeSince, pointsFor, scaleFor, validateEntry, type ProgressEntry } from "./progress";

const today = "2026-12-03";

describe("Entering a progress number", () => {
  it("Later-AC6: saves a weight with its date, rounded to one decimal", () => {
    expect(validateEntry({ kind: "weight", value: "175.46", date: "2026-12-01" }, today)).toEqual({
      ok: true,
      entry: { kind: "weight", value: 175.5, date: "2026-12-01" },
    });
  });
  it("Later-AC7: rejects an empty, non-number or impossible weight with a hint", () => {
    for (const value of ["", "abc", "-5", "5", "9999"]) {
      const r = validateEntry({ kind: "weight", value, date: today }, today);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.value).toMatch(/pounds/);
    }
  });
  it("Later-AC7: checks body fat as a percent, with a percent hint", () => {
    const bad = validateEntry({ kind: "body_fat", value: "150", date: today }, today);
    expect(bad.ok === false && bad.errors.value).toMatch(/percent/);
    expect(validateEntry({ kind: "body_fat", value: "18", date: today }, today).ok).toBe(true);
  });
  it("Later-AC7: rejects an unknown kind, an invalid date, or a future date", () => {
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

describe("Progress number chart", () => {
  it("Later-AC6: charts one kind of number, oldest first", () => {
    expect(pointsFor(entries, "weight").map((p) => p.id)).toEqual(["a", "b", "c"]);
  });
  it("Later-AC6: leaves some space above and below the data on the chart", () => {
    const s = scaleFor(pointsFor(entries, "weight"));
    expect(s.yMin).toBeLessThan(175.4);
    expect(s.yMax).toBeGreaterThan(181);
    expect(s.minT).toBeLessThan(s.maxT);
  });
  it("Later-AC6: uses whole numbers for the chart gridlines", () => {
    const s = scaleFor(pointsFor(entries, "weight"));
    expect((s.yMax - s.yMin) % 3).toBe(0);
  });
  it("Later-AC6: still draws a chart with only one entry", () => {
    const s = scaleFor(pointsFor(entries, "body_fat"));
    expect(s.yMax - s.yMin).toBeGreaterThan(0);
  });
  it("Later-AC6: shows the change since the first entry, or none with only one", () => {
    expect(changeSince(pointsFor(entries, "weight"))).toBe(-5.6);
    expect(changeSince(pointsFor(entries, "body_fat"))).toBeNull();
  });
});
