import { describe, expect, it } from "vitest";
import { ageFromBirthDate } from "./age";

const today = new Date(2026, 11, 3); // Dec 3, 2026

describe("Age from birth date", () => {
  it("S3-AC1: works out age in whole years from the birth date", () => {
    expect(ageFromBirthDate("2004-03-14", today)).toBe(22);
  });
  it("S3-AC1: does not count this year until the birthday has passed", () => {
    expect(ageFromBirthDate("2004-12-04", today)).toBe(21);
  });
  it("S3-AC1: counts a year older on the birthday itself", () => {
    expect(ageFromBirthDate("2004-12-03", today)).toBe(22);
  });
  it("S3-AC2: rejects a birth date that is invalid or in the future", () => {
    expect(ageFromBirthDate("", today)).toBeUndefined();
    expect(ageFromBirthDate("not a date", today)).toBeUndefined();
    expect(ageFromBirthDate("2030-01-01", today)).toBeUndefined();
  });
});
