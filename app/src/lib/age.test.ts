import { describe, expect, it } from "vitest";
import { ageFromBirthDate } from "./age";

const today = new Date(2026, 11, 3); // Dec 3, 2026

describe("ageFromBirthDate", () => {
  it("counts whole years", () => {
    expect(ageFromBirthDate("2004-03-14", today)).toBe(22);
  });
  it("has not had the birthday yet this year", () => {
    expect(ageFromBirthDate("2004-12-04", today)).toBe(21);
  });
  it("turns a year older on the birthday itself", () => {
    expect(ageFromBirthDate("2004-12-03", today)).toBe(22);
  });
  it("rejects bad or future dates", () => {
    expect(ageFromBirthDate("", today)).toBeUndefined();
    expect(ageFromBirthDate("not a date", today)).toBeUndefined();
    expect(ageFromBirthDate("2030-01-01", today)).toBeUndefined();
  });
});
