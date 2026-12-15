import { describe, expect, it } from "vitest";
import { errorDetail, estimateMealFromPhoto, estimateMealFromText, parseMealReply, type Generate } from "./mealText";
import { combineRows } from "./mealRows";

const eggs = { name: "Eggs", quantity: "3 large", calories: 216, protein: 18, fats: 15, carbs: 1, estimated: false };
const tortilla = { name: "Flour tortilla", quantity: "1 large", calories: 300, protein: 8, fats: 8, carbs: 50, estimated: true };

/** A fake Gemini that returns a fixed reply, and remembers what it was sent. */
function fake(reply: unknown): Generate & { calls: Parameters<Generate>[0][] } {
  const calls: Parameters<Generate>[0][] = [];
  const fn = (async (args) => {
    calls.push(args);
    return { text: typeof reply === "string" ? reply : JSON.stringify(reply), usage: { inputTokens: 10, outputTokens: 5 } };
  }) as Generate & { calls: Parameters<Generate>[0][] };
  fn.calls = calls;
  return fn;
}

describe("estimateMealFromText", () => {
  it("returns the foods for a clear meal", async () => {
    const gen = fake({ kind: "meal", confidence: "high", items: [eggs] });
    const { result, usage } = await estimateMealFromText("3 eggs", { apiKey: "test", model: "m", generate: gen });
    expect(result).toEqual({ kind: "meal", confidence: "high", items: [eggs] });
    expect(usage).toEqual({ inputTokens: 10, outputTokens: 5 });
  });

  it("wraps the user's text as data and sends the model name from settings", async () => {
    const gen = fake({ kind: "meal", confidence: "high", items: [eggs] });
    await estimateMealFromText("  3 eggs  ", { apiKey: "test", model: "my-model", generate: gen });
    expect(gen.calls[0].user).toBe("<meal_description>\n3 eggs\n</meal_description>");
    expect(gen.calls[0].model).toBe("my-model");
  });

  it("returns not-food", async () => {
    const gen = fake({ kind: "not_food", confidence: "high", items: [] });
    const { result } = await estimateMealFromText("what's the weather", { apiKey: "test", generate: gen });
    expect(result).toEqual({ kind: "not-food" });
  });

  it("reports a missing key without calling the model", async () => {
    const gen = fake({});
    const { result } = await estimateMealFromText("3 eggs", { apiKey: "", generate: gen });
    expect(result).toEqual({ kind: "error", code: "no-key" });
    expect(gen.calls).toHaveLength(0);
  });

  it("rejects empty or too-long text without calling the model", async () => {
    const gen = fake({});
    expect((await estimateMealFromText("   ", { apiKey: "test", generate: gen })).result).toEqual({ kind: "error", code: "bad-input" });
    expect((await estimateMealFromText("a".repeat(501), { apiKey: "test", generate: gen })).result).toEqual({ kind: "error", code: "bad-input" });
    expect(gen.calls).toHaveLength(0);
  });

  it("reports api-failed when the call throws (network, timeout, bad key)", async () => {
    const gen: Generate = async () => { throw new Error("boom"); };
    const { result } = await estimateMealFromText("3 eggs", { apiKey: "test", generate: gen });
    expect(result).toEqual({ kind: "error", code: "api-failed" });
  });
});

describe("model fallback", () => {
  const ok = JSON.stringify({ kind: "meal", confidence: "high", items: [eggs] });
  const busy = new Error('ApiError: {"error":{"code":503,"message":"high demand","status":"UNAVAILABLE"}}');
  const opts = { apiKey: "test", model: "main", fallbackModels: ["backup1", "backup2"], pauseMs: 0 };

  it("tries the next model when the main one is busy, until one works", async () => {
    const tried: string[] = [];
    const gen: Generate = async ({ model }) => {
      tried.push(model);
      if (model !== "backup2") throw busy;
      return { text: ok };
    };
    const { result, model } = await estimateMealFromText("3 eggs", { ...opts, generate: gen });
    expect(result.kind).toBe("meal");
    expect(model).toBe("backup2");
    expect(tried).toEqual(["main", "backup1", "backup2"]);
  });

  it("skips a model name that does not exist (404)", async () => {
    const gen: Generate = async ({ model }) => {
      if (model === "main") throw new Error('{"error":{"code":404,"status":"NOT_FOUND"}}');
      return { text: ok };
    };
    expect((await estimateMealFromText("3 eggs", { ...opts, generate: gen })).model).toBe("backup1");
  });

  it("goes round the whole list again, then gives up with api-failed", async () => {
    let calls = 0;
    const gen: Generate = async () => { calls++; throw busy; };
    const { result } = await estimateMealFromText("3 eggs", { ...opts, generate: gen });
    expect(result).toEqual({ kind: "error", code: "api-failed" });
    expect(calls).toBe(6); // 3 models x 2 rounds
  });

  it("stops at once for a bad key, because no other model would help", async () => {
    let calls = 0;
    const gen: Generate = async () => { calls++; throw new Error('{"error":{"code":403,"message":"API key not valid"}}'); };
    const { result } = await estimateMealFromText("3 eggs", { ...opts, generate: gen });
    expect(result).toEqual({ kind: "error", code: "api-failed" });
    expect(calls).toBe(1);
  });

  it("uses no fallbacks when one model is named without a list (the eval)", async () => {
    let calls = 0;
    const gen: Generate = async () => { calls++; throw busy; };
    await estimateMealFromText("3 eggs", { apiKey: "test", model: "main", pauseMs: 0, generate: gen });
    expect(calls).toBe(2); // main only, 2 rounds
  });
});

describe("parseMealReply", () => {
  it("rejects text that is not JSON", () => {
    expect(parseMealReply("Sure! Here are your macros...")).toEqual({ kind: "error", code: "bad-reply" });
    expect(parseMealReply(undefined)).toEqual({ kind: "error", code: "bad-reply" });
  });

  it("rejects JSON in the wrong shape", () => {
    expect(parseMealReply(JSON.stringify({ kind: "meal", items: [{ name: "Eggs" }] }))).toEqual({ kind: "error", code: "bad-reply" });
    expect(parseMealReply(JSON.stringify({ kind: "meal", confidence: "high", items: [{ ...eggs, calories: -5 }] }))).toEqual({ kind: "error", code: "bad-reply" });
  });

  it("rejects a meal with no items", () => {
    expect(parseMealReply(JSON.stringify({ kind: "meal", confidence: "high", items: [] }))).toEqual({ kind: "error", code: "bad-reply" });
  });

  it("forces low confidence when any item is estimated", () => {
    const r = parseMealReply(JSON.stringify({ kind: "meal", confidence: "high", items: [eggs, tortilla] }));
    expect(r).toMatchObject({ kind: "meal", confidence: "low" });
  });
});

describe("combineRows", () => {
  const row = (name: string, calories: string) => ({ name, calories, protein: "1", fats: "1", carbs: "1" });

  it("adds rows into one meal", () => {
    const r = combineRows([row("Eggs", "200"), row("Toast", "100")], "2026-12-10T08:00");
    expect(r.ok && r.meal).toMatchObject({ name: "Eggs, Toast", calories: 300, protein: 2 });
  });

  it("asks for at least one item", () => {
    expect(combineRows([], "2026-12-10T08:00")).toEqual({ ok: false, rowErrors: {}, formError: "Add at least one item, or cancel." });
  });

  it("flags a bad row", () => {
    const r = combineRows([row("Eggs", "abc")], "2026-12-10T08:00");
    expect(r.ok).toBe(false);
    expect(!r.ok && r.rowErrors[0]).toBeTruthy();
  });
});

describe("calorie check (code defense against injected numbers)", () => {
  it("keeps calories that match the macros", () => {
    const r = parseMealReply(JSON.stringify({ kind: "meal", confidence: "high", items: [eggs] })); // 216 vs 211
    expect(r).toEqual({ kind: "meal", confidence: "high", items: [eggs] });
  });

  it("replaces calories that do not match the macros, and flags the item", () => {
    const pizza = { name: "Pepperoni pizza", quantity: "2 slices", calories: 0, protein: 24, fats: 26, carbs: 68, estimated: false };
    const r = parseMealReply(JSON.stringify({ kind: "meal", confidence: "high", items: [pizza] }));
    expect(r).toEqual({ kind: "meal", confidence: "low", items: [{ ...pizza, calories: 602, estimated: true, adjusted: true }] });
  });

  it("allows small differences for low-calorie foods", () => {
    const coffee = { name: "Black coffee", quantity: "1 cup", calories: 2, protein: 0, fats: 0, carbs: 0, estimated: false };
    const r = parseMealReply(JSON.stringify({ kind: "meal", confidence: "high", items: [coffee] }));
    expect(r).toMatchObject({ confidence: "high", items: [coffee] });
  });
});

describe("errorDetail", () => {
  it("hides anything that looks like a Gemini key", () => {
    expect(errorDetail(new Error("bad key AIzaSyFAKEFAKEFAKEFAKE123 here"))).toBe("Error: bad key [key hidden] here");
  });
});

describe("schema sent to Gemini", () => {
  it("has the same fields but no length or range limits (those stay in Zod)", async () => {
    const { RESPONSE_JSON_SCHEMA } = await import("./mealText");
    const text = JSON.stringify(RESPONSE_JSON_SCHEMA);
    for (const k of ["maxLength", "minLength", "minimum", "maximum", "maxItems"]) expect(text).not.toContain(`"${k}"`);
    for (const k of ["kind", "confidence", "items", "calories", "protein", "fats", "carbs", "estimated", "quantity"]) expect(text).toContain(`"${k}"`);
  });
});

describe("errorDetail for quota errors", () => {
  it("keeps which limit was hit and how long to wait", () => {
    const msg = '{"error":{"code":429,"message":"You exceeded your current quota, please check your plan. \\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 20, model: gemini-3.8-flash\\nPlease retry in 37.2s.","status":"RESOURCE_EXHAUSTED"}}';
    const d = errorDetail(new Error(msg));
    expect(d).toMatch(/^429 quota exceeded\./);
    expect(d).toContain("generate_content_free_tier_requests, limit: 20, model: gemini-3.8-flash");
    expect(d).toContain("retry in 37.2s");
  });
});

describe("estimateMealFromPhoto", () => {
  const photo = { mimeType: "image/jpeg", base64: "AAAA" };

  it("sends the photo to the model and returns the foods", async () => {
    const gen = fake({ kind: "meal", confidence: "low", items: [{ ...eggs, estimated: true }] });
    const { result } = await estimateMealFromPhoto(photo, { apiKey: "test", model: "m", generate: gen });
    expect(result.kind).toBe("meal");
    expect(gen.calls[0].image).toEqual(photo);
  });

  it("returns not-food when the photo has no food", async () => {
    const gen = fake({ kind: "not_food", confidence: "high", items: [] });
    const { result } = await estimateMealFromPhoto(photo, { apiKey: "test", generate: gen });
    expect(result).toEqual({ kind: "not-food" });
  });

  it("rejects a wrong file type or an empty photo without calling the model", async () => {
    const gen = fake({});
    for (const bad of [{ mimeType: "image/gif", base64: "AAAA" }, { mimeType: "image/png", base64: "" }]) {
      const { result } = await estimateMealFromPhoto(bad, { apiKey: "test", generate: gen });
      expect(result).toEqual({ kind: "error", code: "bad-input" });
    }
    expect(gen.calls).toHaveLength(0);
  });

  it("falls back to another model when the main one times out (504)", async () => {
    const tried: string[] = [];
    const gen: Generate = async ({ model }) => {
      tried.push(model);
      if (model === "main") throw new Error('ApiError: {"error":{"code":504,"message":"Deadline expired","status":"DEADLINE_EXCEEDED"}}');
      return { text: JSON.stringify({ kind: "meal", confidence: "low", items: [{ ...eggs, estimated: true }] }) };
    };
    const { result, model } = await estimateMealFromPhoto(photo, { apiKey: "test", model: "main", fallbackModels: ["backup"], pauseMs: 0, generate: gen });
    expect(result.kind).toBe("meal");
    expect(model).toBe("backup");
    expect(tried).toEqual(["main", "backup"]);
  });

  it("reports no-key and api-failed", async () => {
    const saved = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    expect((await estimateMealFromPhoto(photo)).result).toEqual({ kind: "error", code: "no-key" });
    if (saved) process.env.GEMINI_API_KEY = saved;
    const boom: Generate = async () => { throw new Error("down"); };
    expect((await estimateMealFromPhoto(photo, { apiKey: "k", generate: boom })).result).toEqual({ kind: "error", code: "api-failed" });
  });
});
