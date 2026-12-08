import { describe, expect, it } from "vitest";
import { parseFoodSearch, scaleFood, UnexpectedResponseError } from "./food";

const banana = { product_name: "Banana", brands: "Dole, Other", nutriments: { "energy-kcal_100g": 89, proteins_100g: 1.1, fat_100g: 0.3, carbohydrates_100g: 22.8 } };

describe("parseFoodSearch", () => {
  it("keeps only the fields we need", () => {
    expect(parseFoodSearch({ count: 1, products: [{ ...banana, junk: "x" }] })).toEqual([
      { name: "Banana", brand: "Dole", caloriesPer100g: 89, proteinPer100g: 1.1, fatPer100g: 0.3, carbsPer100g: 22.8 },
    ]);
  });
  it("skips products with no name or no calories", () => {
    const r = parseFoodSearch({ products: [{ product_name: "", nutriments: { "energy-kcal_100g": 10 } }, { product_name: "Mystery", nutriments: {} }, banana] });
    expect(r.map((x) => x.name)).toEqual(["Banana"]);
  });
  it("treats missing macros as 0", () => {
    const r = parseFoodSearch({ products: [{ product_name: "Water chip", nutriments: { "energy-kcal_100g": 50 } }] });
    expect(r[0]).toMatchObject({ proteinPer100g: 0, fatPer100g: 0, carbsPer100g: 0 });
  });
  it("throws on an unexpected shape", () => {
    for (const bad of [null, "oops", [], {}, { products: "nope" }]) {
      expect(() => parseFoodSearch(bad)).toThrow(UnexpectedResponseError);
    }
  });
});

describe("scaleFood", () => {
  it("scales per-100g numbers to an amount", () => {
    const [f] = parseFoodSearch({ products: [banana] });
    expect(scaleFood(f, 150)).toEqual({ name: "Banana (Dole)", calories: 134, protein: 1.7, fats: 0.5, carbs: 34.2 });
  });
});
