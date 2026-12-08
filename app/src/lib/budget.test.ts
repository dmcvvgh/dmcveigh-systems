import { describe, expect, it } from "vitest";
import {
  checkGoalSafety,
  maintenanceCalories,
  missingBiometrics,
  splitWeek,
  weeklyBudget,
  type Biometrics,
} from "./budget";

const person: Biometrics = { sex: "male", age: 21, heightIn: 70, weightLb: 175, intensity: "moderate" };
const smaller: Biometrics = { sex: "female", age: 21, heightIn: 62, weightLb: 125, intensity: "moderate" };

describe("Weekly calorie budget", () => {
  it("S3-AC7: gives a smaller, lighter person a lower budget than a larger, heavier one", () => {
    expect(maintenanceCalories(smaller)).toBeLessThan(maintenanceCalories(person));
  });
  it("S3-AC7: gives a higher budget for higher training intensity", () => {
    const light = maintenanceCalories({ ...person, intensity: "light" });
    const high = maintenanceCalories({ ...person, intensity: "high" });
    expect(high).toBeGreaterThan(light);
  });
  it("S3-AC7: sets the budget below maintenance for a cut and above it for a bulk", () => {
    const base = maintenanceCalories(person) * 7;
    expect(weeklyBudget(person, { direction: "cut", amountLb: 5, weeks: 10 })).toBeLessThan(base);
    expect(weeklyBudget(person, { direction: "bulk", amountLb: 5, weeks: 10 })).toBeGreaterThan(base);
  });
  it("S3-AC7: uses about 3,500 calories per pound", () => {
    const base = maintenanceCalories(person) * 7;
    const cut = weeklyBudget(person, { direction: "cut", amountLb: 10, weeks: 10 }); // 1 lb a week
    expect(base - cut).toBe(3500);
  });
});

describe("Splitting the week by training day", () => {
  it("S3-AC8: the daily budgets add up to the weekly budget", () => {
    const { perDay } = splitWeek(14000, [1, 3, 5]);
    expect(Math.abs(perDay.reduce((a, b) => a + b, 0) - 14000)).toBeLessThanOrEqual(3);
  });
  it("S3-AC8: gives each heavy day more calories than each rest day", () => {
    const { perDay } = splitWeek(14000, [1, 3, 5]);
    expect(perDay[1]).toBeGreaterThan(perDay[0]);
    expect(perDay[3]).toBeGreaterThan(perDay[2]);
  });
});

describe("Splitting the week with no heavy days", () => {
  it("S3-AC9: splits the budget evenly when no heavy days are picked, and says so", () => {
    const plan = splitWeek(14000, []);
    expect(plan.splitEvenly).toBe(true);
    expect(new Set(plan.perDay).size).toBe(1);
  });
});

describe("Goal safety check", () => {
  it("S3-AC10: flags losing more than 2 lb a week and suggests a smaller goal", () => {
    const result = checkGoalSafety(person, { direction: "cut", amountLb: 10, weeks: 2 }); // 5 lb a week
    expect(result.unsafe).toBe(true);
    expect(result.saferAmountLb).toBeLessThan(10);
    expect(result.saferAmountLb).toBeLessThanOrEqual(4); // 2 lb a week for 2 weeks
  });
  it("S3-AC10: flags a daily budget under the 1,200-calorie floor", () => {
    const result = checkGoalSafety(smaller, { direction: "cut", amountLb: 8, weeks: 4 });
    expect(result.unsafe).toBe(true);
    expect(result.reasons.join(" ")).toMatch(/1,200/);
  });
  it("S3-AC10: does not flag a gentle cut", () => {
    expect(checkGoalSafety(person, { direction: "cut", amountLb: 5, weeks: 10 }).unsafe).toBe(false);
  });
  it("S3-AC10: does not flag a bulk", () => {
    expect(checkGoalSafety(person, { direction: "bulk", amountLb: 10, weeks: 2 }).unsafe).toBe(false);
  });
});

describe("Checking the set-up form", () => {
  it("S3-AC2: names each missing biometric", () => {
    expect(missingBiometrics({ age: 21 })).toEqual(["sex", "heightIn", "weightLb", "intensity"]);
  });
  it("S3-AC2: accepts a complete set of biometrics", () => {
    expect(missingBiometrics(person)).toEqual([]);
  });
  it("S3-AC2: treats a zero or negative height, weight or age as missing", () => {
    expect(missingBiometrics({ ...person, age: 0 })).toEqual(["age"]);
  });
});
