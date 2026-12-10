// Food lookup (Open Food Facts): turning its answer into the few numbers we need (Lab 6, Part E).
// Pure functions: no network, so they are easy to test.

export interface FoodResult {
  name: string;
  brand: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
}

export type FoodErrorCode = "bad_request" | "slow" | "unavailable" | "unexpected";

/** What the user sees for each failure. */
export const FOOD_ERRORS: Record<FoodErrorCode, string> = {
  bad_request: "Type at least 2 letters of a food name.",
  slow: "The food database is taking too long. Try again, or enter the numbers by hand.",
  unavailable: "The food database is not available right now. Enter the numbers by hand.",
  unexpected: "The food database sent something we could not read. Enter the numbers by hand.",
};

export class UnexpectedResponseError extends Error {}

function num(v: unknown): number {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : 0;
}

/**
 * Picks the fields we need from an Open Food Facts search answer.
 * Throws UnexpectedResponseError if the answer is not the shape we expect.
 * Products with no English name or no calories are skipped. The English name is product_name_en;
 * if that is missing, product_name is used only when the product's main language (lang) is English.
 */
export function parseFoodSearch(json: unknown): FoodResult[] {
  if (!json || typeof json !== "object" || !Array.isArray((json as { products?: unknown }).products)) {
    throw new UnexpectedResponseError("No products list");
  }
  const out: FoodResult[] = [];
  for (const p of (json as { products: unknown[] }).products) {
    if (!p || typeof p !== "object") continue;
    const product = p as { product_name?: unknown; product_name_en?: unknown; lang?: unknown; brands?: unknown; nutriments?: Record<string, unknown> };
    const name = englishName(product);
    const n = product.nutriments;
    if (!name || !n || typeof n !== "object") continue;
    const kcal = Number(n["energy-kcal_100g"]);
    if (!Number.isFinite(kcal) || kcal < 0) continue;
    out.push({
      name,
      brand: typeof product.brands === "string" ? product.brands.split(",")[0].trim() : "",
      caloriesPer100g: kcal,
      proteinPer100g: num(n["proteins_100g"]),
      fatPer100g: num(n["fat_100g"]),
      carbsPer100g: num(n["carbohydrates_100g"]),
    });
  }
  return out;
}

/** The product's English name, or "" if it has none. */
function englishName(p: { product_name?: unknown; product_name_en?: unknown; lang?: unknown }): string {
  const en = typeof p.product_name_en === "string" ? p.product_name_en.trim() : "";
  if (en) return en;
  const main = typeof p.product_name === "string" ? p.product_name.trim() : "";
  return p.lang === "en" ? main : "";
}

/** The numbers for `grams` of a food, ready to fill the meal form (calories whole, grams to 1 decimal). */
export function scaleFood(food: FoodResult, grams: number) {
  const f = grams / 100;
  const one = (n: number) => Math.round(n * f * 10) / 10;
  return {
    name: food.brand ? `${food.name} (${food.brand})` : food.name,
    calories: Math.round(food.caloriesPer100g * f),
    protein: one(food.proteinPer100g),
    fats: one(food.fatPer100g),
    carbs: one(food.carbsPer100g),
  };
}
