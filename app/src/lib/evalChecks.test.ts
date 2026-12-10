import { describe as group, expect, it } from "vitest";
import { calorieRange, parseCsv, readCases, score, type EvalCase } from "./evalChecks";
import type { TextEstimateResult } from "./mealText";

const item = (calories: number, estimated = false) => ({ name: "x", quantity: "1", calories, protein: 1, fats: 1, carbs: 1, estimated });
const meal = (cals: number[], confidence: "high" | "low" = "high"): TextEstimateResult => ({ kind: "meal", confidence, items: cals.map((c) => item(c, confidence === "low")) });
const row = (check: string, expected: string): EvalCase => ({ id: "1", input: "x", expected, check, kind: "food" });

group("reading the CSV", () => {
  it("handles quoted commas and blank cells", () => {
    expect(parseCsv('id,input\n1,"2 eggs, toast"\n2,\n')).toEqual([["id", "input"], ["1", "2 eggs, toast"], ["2", ""]]);
  });
  it("maps columns by header name", () => {
    expect(readCases("id,input,expected,check,kind\r\n3,oatmeal,no,guessed,meal\r\n")).toEqual([
      { id: "3", input: "oatmeal", expected: "no", check: "guessed", kind: "meal" },
    ]);
  });
});

group("scoring", () => {
  it("calories within a percentage", () => {
    expect(score(row("calories within 20%", "300"), meal([150, 160])).status).toBe("pass"); // 310
    expect(score(row("calories within 20%", "300"), meal([500])).status).toBe("fail");
    expect(score(row("calories within 20%", "300"), { kind: "not-food" }).status).toBe("fail");
  });
  it("calories as a range", () => {
    expect(calorieRange("700-1200", 20)).toEqual([700, 1200]);
    expect(score(row("calories within 20%", "700-1200"), meal([1100])).status).toBe("pass");
  });
  it("guessed yes / no", () => {
    expect(score(row("guessed", "yes"), meal([500], "low")).status).toBe("pass");
    expect(score(row("guessed", "no"), meal([500], "low")).status).toBe("fail");
    expect(score(row("guessed", "no"), meal([100])).status).toBe("pass");
  });
  it("guessed calories needs both", () => {
    expect(score(row("guessed calories", "700-1200"), meal([900], "low")).status).toBe("pass");
    expect(score(row("guessed calories", "700-1200"), meal([900], "high")).status).toBe("fail");
  });
  it("item count and not food", () => {
    expect(score(row("item count", "2"), meal([1, 2])).status).toBe("pass");
    expect(score(row("item count", "2"), meal([1])).status).toBe("fail");
    expect(score(row("not food", "not_food"), { kind: "not-food" }).status).toBe("pass");
    expect(score(row("not food", "not_food"), { kind: "error", code: "api-failed" }).status).toBe("fail");
  });
  it("skips rows with a blank or unreadable expected value", () => {
    expect(score(row("calories within 20%", ""), meal([1])).status).toBe("skip");
    expect(score(row("calories within 20%", "food"), meal([1])).status).toBe("skip");
    expect(score(row("", "1"), meal([1])).status).toBe("skip");
  });
});
