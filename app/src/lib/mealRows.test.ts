import { describe, expect, it } from "vitest";
import { scaleRows, type Row } from "./mealRows";

const row: Row = { name: "Lasagna", calories: "400", protein: "20", fats: "15", carbs: "45" };

describe("scaleRows", () => {
  it("scales every number and keeps the name", () => {
    expect(scaleRows([row], 2)[0]).toMatchObject({ name: "Lasagna", calories: "800", protein: "40", fats: "30", carbs: "90" });
  });
  it("rounds to whole numbers", () => {
    expect(scaleRows([{ ...row, protein: "5" }], 1.5)[0].protein).toBe("8");
  });
  it("leaves blank values alone", () => {
    expect(scaleRows([{ ...row, fats: "" }], 2)[0].fats).toBe("");
  });
});
