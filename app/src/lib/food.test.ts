import { describe, expect, it } from "vitest";
import { parseFoodSearch, scaleFood, UnexpectedResponseError } from "./food";

const banana = { product_name: "Banana", lang: "en", brands: "Dole, Other", nutriments: { "energy-kcal_100g": 89, proteins_100g: 1.1, fat_100g: 0.3, carbohydrates_100g: 22.8 } };

describe("Reading food lookup results", () => {
  it("S1-AC9: keeps only the name, brand, calories and macros from a food lookup", () => {
    expect(parseFoodSearch({ count: 1, products: [{ ...banana, junk: "x" }] })).toEqual([
      { name: "Banana", brand: "Dole", caloriesPer100g: 89, proteinPer100g: 1.1, fatPer100g: 0.3, carbsPer100g: 22.8 },
    ]);
  });
  it("S1-AC9: uses the English name when a product has one", () => {
    const r = parseFoodSearch({ products: [{ ...banana, lang: "fr", product_name: "Banane", product_name_en: "Banana" }] });
    expect(r.map((f) => f.name)).toEqual(["Banana"]);
  });
  it("S1-AC9: skips products with no English name", () => {
    const r = parseFoodSearch({ products: [{ ...banana, lang: "de", product_name: "Bananenchips" }, { ...banana, lang: undefined, product_name: "Plátano" }, banana] });
    expect(r.map((f) => f.name)).toEqual(["Banana"]);
  });
  it("S1-AC9: skips looked-up foods with no name or no calories", () => {
    const r = parseFoodSearch({ products: [{ product_name: "", nutriments: { "energy-kcal_100g": 10 } }, { product_name: "Mystery", nutriments: {} }, banana] });
    expect(r.map((x) => x.name)).toEqual(["Banana"]);
  });
  it("S1-AC9: counts a looked-up food's missing macros as 0", () => {
    const r = parseFoodSearch({ products: [{ product_name: "Water chip", lang: "en", nutriments: { "energy-kcal_100g": 50 } }] });
    expect(r[0]).toMatchObject({ proteinPer100g: 0, fatPer100g: 0, carbsPer100g: 0 });
  });
  it("S1-AC9: fails clearly when the lookup answer has an unexpected shape", () => {
    for (const bad of [null, "oops", [], {}, { products: "nope" }]) {
      expect(() => parseFoodSearch(bad)).toThrow(UnexpectedResponseError);
    }
  });
});

describe("Scaling a looked-up food to an amount", () => {
  it("S1-AC9: scales per-100 g calories and macros to the amount eaten", () => {
    const [f] = parseFoodSearch({ products: [banana] });
    expect(scaleFood(f, 150)).toEqual({ name: "Banana (Dole)", calories: 134, protein: 1.7, fats: 0.5, carbs: 34.2 });
  });
});
