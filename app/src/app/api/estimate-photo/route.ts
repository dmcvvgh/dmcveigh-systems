// Server route for "Add a meal from a photo". The browser posts a (shrunk) photo here as form data;
// only this server code holds GEMINI_API_KEY. The photo is passed to Gemini once and never saved.
import { estimateMealFromPhoto, type TextEstimateError } from "@/lib/mealText";

// Vercel stops a server function after a default time; reading a photo can take a while, so allow up to 60 s.
export const maxDuration = 60;

const STATUS: Record<TextEstimateError, number> = {
  "bad-input": 400, // missing, wrong type, or too big
  "no-key": 503,
  "api-failed": 502,
  "bad-reply": 502,
};

export async function POST(request: Request) {
  let file: FormDataEntryValue | null = null;
  try {
    file = (await request.formData()).get("photo");
  } catch {
    file = null;
  }
  if (!file || typeof file === "string") return Response.json({ kind: "error", code: "bad-input" }, { status: 400 });

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const { result, detail } = await estimateMealFromPhoto({ mimeType: file.type, base64 });
  if (detail) console.warn(`[estimate-photo] ${result.kind === "error" ? "Gemini call failed" : "fell back"}: ${detail}`);
  // detail is already scrubbed of API keys; it is sent so the screen can show what went wrong while we tune this feature.
  if (result.kind === "error") return Response.json({ ...result, detail }, { status: STATUS[result.code] });
  return Response.json(result);
}
