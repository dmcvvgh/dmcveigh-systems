// "Describe a meal": turn the user's words into foods and macros with Gemini (specs/ai-feature.md).
// Server-only: it needs the API key. The route (/api/estimate-meal) and the eval script
// (npm run eval) both call estimateMealFromText, so the eval tests exactly what the app runs.
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { MEAL_ESTIMATE_PROMPT, mealUserMessage } from "../../prompts/meal-estimate";
import { MEAL_PHOTO_PROMPT, PHOTO_USER_MESSAGE } from "../../prompts/meal-photo";

export const MAX_MEAL_TEXT = 500;
export const DEFAULT_MODEL = "gemini-3.8-flash";
// If the main model is busy or unavailable, the app tries these next, in order. Override with
// GEMINI_FALLBACK_MODELS in app/.env.local (comma-separated). A name that does not exist is simply skipped.
export const DEFAULT_FALLBACK_MODELS = ["gemini-3.8-flash-lite", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
const ROUNDS = 2; // go through the whole list this many times before giving up
const PAUSE_MS = 1500; // wait between rounds, so a brief spike can clear
const TIMEOUT_MS = 15000;
const PHOTO_TIMEOUT_MS = 25000; // reading a picture takes the model longer than reading text; short enough to leave time to try a fallback
const BUDGET_MS = 55000; // stop starting new attempts after this long: the routes allow a function 60 s on Vercel
const MIN_ATTEMPT_MS = 8000; // do not start an attempt with less than this left

// The shape Gemini must reply with. Zod checks every reply against it before the app uses it.
const grams = z.number().min(0).max(5000);
export const MealItemSchema = z.object({
  name: z.string().min(1).max(100),
  quantity: z.string().max(60),
  calories: z.number().min(0).max(10000),
  protein: grams,
  fats: grams,
  carbs: grams,
  estimated: z.boolean(), // true = guessed from a typical recipe, not typed by the user
});
export const MealEstimateSchema = z.object({
  kind: z.enum(["meal", "not_food"]),
  confidence: z.enum(["high", "low"]), // used by the app to decide on the "check the ingredients" pop-up; not shown as a number
  items: z.array(MealItemSchema).max(30),
});
export type MealItem = z.infer<typeof MealItemSchema> & {
  adjusted?: boolean; // calories did not match the macros, so the app recalculated them
};

// The same shape in JSON Schema for Gemini, but without the length and range limits: Gemini turns
// every limit into rules it must follow while writing, and too many of them makes it refuse the
// request ("schema produces a constraint that has too many states"). Zod still enforces all the
// limits on every reply in parseMealReply, so nothing is lost.
const LIMIT_KEYWORDS = ["minLength", "maxLength", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "minItems", "maxItems", "$schema"];
export function withoutLimits(schema: unknown): unknown {
  if (Array.isArray(schema)) return schema.map(withoutLimits);
  if (!schema || typeof schema !== "object") return schema;
  return Object.fromEntries(
    Object.entries(schema).filter(([k]) => !LIMIT_KEYWORDS.includes(k)).map(([k, v]) => [k, withoutLimits(v)]),
  );
}
export const RESPONSE_JSON_SCHEMA = withoutLimits(z.toJSONSchema(MealEstimateSchema));

export type TextEstimateError = "no-key" | "bad-input" | "api-failed" | "bad-reply";
export type TextEstimateResult =
  | { kind: "meal"; confidence: "high" | "low"; items: MealItem[] }
  | { kind: "not-food" }
  | { kind: "error"; code: TextEstimateError };

/** A meal photo sent to the model: base64 text plus its type. It is used for one call and never stored. */
export interface PhotoInput { mimeType: string; base64: string }

export interface Usage { inputTokens: number; outputTokens: number }

/** One call to the model: returns its raw text reply and token counts. Swappable in tests. */
export type Generate = (args: { apiKey: string; model: string; system: string; user: string; schema: unknown; image?: PhotoInput }) =>
  Promise<{ text: string | undefined; usage?: Usage }>;

const geminiGenerate: Generate = async ({ apiKey, model, system, user, schema, image }) => {
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: image ? PHOTO_TIMEOUT_MS : TIMEOUT_MS } });
  const res = await ai.models.generateContent({
    model,
    contents: image
      ? [{ role: "user", parts: [{ inlineData: { mimeType: image.mimeType, data: image.base64 } }, { text: user }] }]
      : user,
    config: { systemInstruction: system, responseMimeType: "application/json", responseJsonSchema: schema, temperature: 0,
      // Photos: the model only has to name what it sees, so use low thinking (Gemini 3.8 Flash does not accept "minimal") so it stops timing out (504).
      ...(image ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
    },
  });
  return {
    text: res.text,
    usage: {
      inputTokens: res.usageMetadata?.promptTokenCount ?? 0,
      // Thinking tokens are billed as output, so count them with the visible answer.
      outputTokens: (res.usageMetadata?.candidatesTokenCount ?? 0) + (res.usageMetadata?.thoughtsTokenCount ?? 0),
    },
  };
};

/** Calories worked out from the macros: 4 per gram of protein and carbs, 9 per gram of fat. */
export const caloriesFromMacros = (i: { protein: number; fats: number; carbs: number }) =>
  Math.round(i.protein * 4 + i.carbs * 4 + i.fats * 9);

/**
 * A check in code, not in the prompt, so a prompt injection cannot talk its way past it:
 * if the model's calories are far from what its own macros add up to (more than 25%, or 40 kcal
 * for small foods), use the calculated calories and mark the item for the user to check.
 * Known gap: alcohol adds 7 kcal per gram that the macros do not show, so drinks may be flagged.
 */
export function checkCalories(item: MealItem): MealItem {
  const expected = caloriesFromMacros(item);
  const allowed = Math.max(40, expected * 0.25);
  if (Math.abs(item.calories - expected) <= allowed) return item;
  return { ...item, calories: expected, estimated: true, adjusted: true };
}

/** A short, safe description of a failed call: anything that looks like an API key is hidden. */
export function errorDetail(e: unknown): string {
  const text = (e instanceof Error ? `${e.name}: ${e.message}` : String(e))
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[key hidden]")
    .replace(/\\n/g, " ")
    .replace(/\s+/g, " ");
  // For quota errors (429), keep the part that says WHICH limit was hit, e.g.
  // "Quota exceeded for metric: ...free_tier_requests, limit: 20, model: ..." and "retry in 37s".
  const quota = text.match(/Quota exceeded for metric:[^*\]}"]*/i)?.[0]?.trim();
  const retry = text.match(/retry in ([\d.]+)s/i)?.[0];
  if (/"code":\s*429|RESOURCE_EXHAUSTED/.test(text)) {
    return ["429 quota exceeded.", quota, retry].filter(Boolean).join(" ").slice(0, 400);
  }
  return text.slice(0, 300);
}

/**
 * True when trying a DIFFERENT model (or trying again) could help: the model is busy (503), over its
 * quota (429), erroring (500/502/504), timed out, unreachable, or does not exist (404).
 * False for errors that every model would give, like a bad key or a rejected request (400/401/403).
 */
export function isTryAnotherModel(e: unknown): boolean {
  const text = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  if (/"code":\s*(400|401|403)\b|API key|PERMISSION_DENIED|UNAUTHENTICATED|INVALID_ARGUMENT/i.test(text)) return false;
  return /"code":\s*(404|429|500|502|503|504)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|NOT_FOUND|INTERNAL|DEADLINE|high demand|overloaded|time(d)?[ -]?out|abort|fetch failed|ECONN|ENOTFOUND|network/i.test(text);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Checks a raw reply. Anything that is not valid JSON in the right shape is a "bad-reply". */
export function parseMealReply(text: string | undefined): TextEstimateResult {
  let data: unknown;
  try {
    data = JSON.parse(text ?? "");
  } catch {
    return { kind: "error", code: "bad-reply" };
  }
  const parsed = MealEstimateSchema.safeParse(data);
  if (!parsed.success) return { kind: "error", code: "bad-reply" };
  const { kind, confidence, items } = parsed.data;
  if (kind === "not_food") return { kind: "not-food" };
  if (items.length === 0) return { kind: "error", code: "bad-reply" }; // a "meal" with no food in it
  const checked = items.map(checkCalories);
  // Never trust the model's own label alone: any estimated or adjusted item means low confidence.
  return { kind: "meal", confidence: checked.some((i) => i.estimated) ? "low" : confidence, items: checked };
}

export async function estimateMealFromText(
  rawText: string,
  options: CallOptions = {},
): Promise<{ result: TextEstimateResult; usage?: Usage; detail?: string; model?: string }> {
  const text = rawText.trim();
  if (text.length === 0 || text.length > MAX_MEAL_TEXT) return { result: { kind: "error", code: "bad-input" } };
  return withFallback(options, (generate, apiKey, model) =>
    generate({ apiKey, model, system: MEAL_ESTIMATE_PROMPT, user: mealUserMessage(text), schema: RESPONSE_JSON_SCHEMA }));
}

type CallOptions = { apiKey?: string; model?: string; fallbackModels?: string[]; pauseMs?: number; generate?: Generate };

/**
 * Runs one model call, and if the model is busy or unavailable tries the next model, until one answers.
 * Goes round the whole list twice (pausing between rounds), and stops starting new tries when the time
 * budget is nearly used up. Shared by the text and photo estimates. The caller has checked the key.
 */
async function withFallback(
  options: CallOptions,
  call: (generate: Generate, apiKey: string, model: string) => ReturnType<Generate>,
): Promise<{ result: TextEstimateResult; usage?: Usage; detail?: string; model?: string }> {
  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY;
  if (!apiKey) return { result: { kind: "error", code: "no-key" } };
  const model = options.model ?? process.env.GEMINI_MODEL ?? DEFAULT_MODEL;
  const generate = options.generate ?? geminiGenerate;
  // The eval passes one model on purpose (it tests that model), so it gets no fallbacks.
  const envFallbacks = process.env.GEMINI_FALLBACK_MODELS?.split(",").map((m) => m.trim()).filter(Boolean);
  const fallbacks = options.fallbackModels ?? (options.model ? [] : envFallbacks ?? DEFAULT_FALLBACK_MODELS);
  const models = [model, ...fallbacks.filter((m) => m !== model)];
  const pause = options.pauseMs ?? PAUSE_MS;
  const started = Date.now();

  const failures: string[] = [];
  const fail = () => ({ result: { kind: "error", code: "api-failed" } as const, detail: failures.join(" | ").slice(0, 1200) });
  for (let round = 0; round < ROUNDS; round++) {
    if (round > 0) await sleep(pause);
    for (const m of models) {
      if (failures.length > 0 && Date.now() - started > BUDGET_MS - MIN_ATTEMPT_MS) return fail();
      try {
        const reply = await call(generate, apiKey, m);
        const detail = failures.length ? `answered by ${m} after: ${failures.join(" | ")}` : undefined;
        return { result: parseMealReply(reply.text), usage: reply.usage, detail, model: m };
      } catch (e) {
        // detail is for the developer (server log, eval output).
        failures.push(`${m}: ${errorDetail(e)}`);
        if (!isTryAnotherModel(e)) return fail();
      }
    }
  }
  return fail();
}

export const MAX_PHOTO_BASE64 = 6_000_000; // about 4.5 MB of image; the browser shrinks photos far below this
const PHOTO_TYPES = ["image/jpeg", "image/png"];

/** Same as estimateMealFromText, but the model looks at a photo of the plate. The photo is not kept. */
export async function estimateMealFromPhoto(
  image: PhotoInput,
  options: CallOptions = {},
): Promise<{ result: TextEstimateResult; usage?: Usage; detail?: string; model?: string }> {
  if (!PHOTO_TYPES.includes(image.mimeType) || image.base64.length === 0 || image.base64.length > MAX_PHOTO_BASE64) {
    return { result: { kind: "error", code: "bad-input" } };
  }
  return withFallback(options, (generate, apiKey, model) =>
    generate({ apiKey, model, system: MEAL_PHOTO_PROMPT, user: PHOTO_USER_MESSAGE, schema: RESPONSE_JSON_SCHEMA, image }));
}
