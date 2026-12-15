// Server route for "Describe a meal" (specs/ai-feature.md). The browser posts the user's text here;
// only this server code holds GEMINI_API_KEY, so the key never reaches the browser.
import { estimateMealFromText, type TextEstimateError } from "@/lib/mealText";

// Trying fallback models can take longer than one call, so allow the function up to 60 s on Vercel.
export const maxDuration = 60;

const STATUS: Record<TextEstimateError, number> = {
  "bad-input": 400, // empty or too long
  "no-key": 503, // GEMINI_API_KEY is not set on this server
  "api-failed": 502, // Gemini could not be reached, timed out, or refused
  "bad-reply": 502, // Gemini answered, but not in the expected shape
};

export async function POST(request: Request) {
  let text: unknown;
  try {
    text = (await request.json())?.text;
  } catch {
    text = undefined;
  }
  if (typeof text !== "string") return Response.json({ kind: "error", code: "bad-input" }, { status: 400 });

  const { result, detail } = await estimateMealFromText(text);
  if (detail) console.warn(`[estimate-meal] ${result.kind === "error" ? "Gemini call failed" : "fell back"}: ${detail}`); // shows in the npm run dev terminal and Vercel logs
  if (result.kind === "error") return Response.json(result, { status: STATUS[result.code] });
  return Response.json(result);
}
