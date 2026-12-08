import { describe, expect, it } from "vitest";
import { checkPhotoFile, MAX_PHOTO_BYTES, PHOTO_ERROR } from "./photo";
import { standInEstimate, sumFoods } from "./estimate";
import { newestFirst, parseProgressPhotos } from "./progressPhotos";

describe("Meal photo file check", () => {
  it("S1-AC6: accepts a JPG or PNG up to 10 MB", () => {
    expect(checkPhotoFile({ type: "image/jpeg", size: 1000 })).toBeNull();
    expect(checkPhotoFile({ type: "image/png", size: MAX_PHOTO_BYTES })).toBeNull();
  });
  it("S1-AC6: rejects a PDF or GIF with \"Use a JPG or PNG under 10 MB\"", () => {
    expect(checkPhotoFile({ type: "application/pdf", size: 1000 })).toBe(PHOTO_ERROR);
    expect(checkPhotoFile({ type: "image/gif", size: 1000 })).toBe(PHOTO_ERROR);
    expect(PHOTO_ERROR).toBe("Use a JPG or PNG under 10 MB");
  });
  it("S1-AC6: rejects a photo over 10 MB", () => {
    expect(checkPhotoFile({ type: "image/jpeg", size: MAX_PHOTO_BYTES + 1 })).toBe(PHOTO_ERROR);
  });
});

describe("Meal estimate from a photo (stand-in for the AI)", () => {
  it("S1-AC1: turns a meal photo into foods with calories, marked as a sample", () => {
    const r = standInEstimate("lunch.jpg");
    expect(r.kind).toBe("meal");
    if (r.kind === "meal") {
      expect(r.isSample).toBe(true);
      expect(r.foods.length).toBeGreaterThan(0);
    }
  });
  it("S1-AC3: says a photo that is not a meal is not food", () => {
    expect(standInEstimate("My-NotFood.png").kind).toBe("not-food");
  });
  it("S1-AC7: reports a failed read when the photo cannot be estimated", () => {
    expect(standInEstimate("fail.jpg").kind).toBe("error");
  });
  it("S1-AC2: editing one estimate before confirming does not change the next one", () => {
    const a = standInEstimate("a.jpg");
    const b = standInEstimate("b.jpg");
    if (a.kind === "meal" && b.kind === "meal") {
      a.foods[0].calories = 1;
      expect(b.foods[0].calories).not.toBe(1);
    }
  });
});

describe("Adding up the foods on a plate", () => {
  it("S1-AC1: adds the foods into one total of calories and each macro", () => {
    expect(
      sumFoods([
        { name: "a", calories: 100, protein: 10, fats: 1, carbs: 5 },
        { name: "b", calories: 50, protein: 2, fats: 2, carbs: 8 },
      ]),
    ).toEqual({ calories: 150, protein: 12, fats: 3, carbs: 13 });
  });
});

describe("Progress photos", () => {
  const p = (id: string, date: string) => ({ id, date, image: "data:image/jpeg;base64,AAAA" });
  it("Later-AC1: reads saved photos with their dates and skips damaged ones", () => {
    expect(parseProgressPhotos(JSON.stringify([p("a", "2026-11-25"), { id: 1 }, { id: "x", date: "d", image: "http://evil" }]))).toEqual([
      p("a", "2026-11-25"),
    ]);
    expect(parseProgressPhotos(null)).toEqual([]);
    expect(parseProgressPhotos("junk")).toEqual([]);
  });
  it("Later-AC2: lists progress photos newest first", () => {
    expect(newestFirst([p("old", "2026-11-01"), p("new", "2026-11-25")]).map((x) => x.id)).toEqual(["new", "old"]);
  });
});
