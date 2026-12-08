import { describe, expect, it } from "vitest";
import { parseProfile, validateGoal, weeksUntil } from "./profile";

const today = new Date(2026, 10, 25); // Nov 25, 2026

describe("Weeks until the target date", () => {
  it("S3-AC3: counts the weeks until the target date", () => {
    expect(weeksUntil("2026-12-09", today)).toBe(2);
  });
});

describe("Setting a goal", () => {
  it("S3-AC3: accepts a goal with a direction, an amount and a date", () => {
    expect(validateGoal({ direction: "cut", amountLb: 10, targetDate: "2027-02-01" }, today)).toBeNull();
  });
  it("S3-AC3: rejects a goal with no cut or bulk direction", () => {
    expect(validateGoal({ amountLb: 10, targetDate: "2027-02-01" }, today)).toMatch(/cut or bulk/);
  });
  it("S3-AC3: rejects a target amount that is not a number", () => {
    expect(validateGoal({ direction: "cut", targetDate: "2027-02-01" }, today)).toMatch(/pounds/);
    expect(validateGoal({ direction: "cut", amountLb: 0, targetDate: "2027-02-01" }, today)).toMatch(/pounds/);
  });
  it("S3-AC3: rejects a target date less than a week away", () => {
    expect(validateGoal({ direction: "cut", amountLb: 5, targetDate: "2026-11-27" }, today)).toMatch(/week/);
    expect(validateGoal({ direction: "cut", amountLb: 5, targetDate: "2026-01-01" }, today)).toMatch(/week/);
  });
});

describe("Reading a saved profile", () => {
  it("S3-AC2: treats an empty or damaged saved profile as not set up", () => {
    expect(parseProfile(null)).toBeNull();
    expect(parseProfile("not json")).toBeNull();
    expect(parseProfile("{}")).toBeNull();
  });
  it("S3-AC1: reads a saved profile back with its biometrics and goal", () => {
    const profile = {
      biometrics: { sex: "male", age: 21, heightIn: 70, weightLb: 175, intensity: "moderate" },
      goal: { direction: "cut", amountLb: 8, targetDate: "2027-02-01" },
      heavyDays: [1, 3, 5],
    };
    expect(parseProfile(JSON.stringify(profile))).toEqual(profile);
  });
});
