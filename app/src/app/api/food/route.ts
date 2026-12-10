// Server route: looks up foods on Open Food Facts so the browser never calls it directly.
// Returns only the fields we need, and one clear error code for each way it can fail.
import { parseFoodSearch, UnexpectedResponseError, type FoodErrorCode } from "@/lib/food";

const API_URL = process.env.FOOD_API_URL ?? "https://world.openfoodfacts.org/cgi/search.pl";
const TIMEOUT_MS = 5000;
const SHOWN = 6; // results shown to the user

function fail(code: FoodErrorCode, status: number) {
  return Response.json({ error: code }, { status });
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || q.length > 60) return fail("bad_request", 400);

  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    search_terms: q,
    search_simple: "1",
    action: "process",
    json: "1",
    page_size: "24", // fetch extra: products without an English name are dropped, then we show 6
    lc: "en", // ask for English
    fields: "product_name,product_name_en,lang,brands,nutriments",
  }).toString();

  let res: Response;
  try {
    res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS), // give up after 5 seconds
      headers: { "User-Agent": "FitnessCalorieTracker/1.0 (class project)" }, // Open Food Facts asks apps to identify themselves
      cache: "no-store",
    });
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    return timedOut ? fail("slow", 504) : fail("unavailable", 502);
  }
  if (!res.ok) return fail("unavailable", 502);

  try {
    return Response.json({ results: parseFoodSearch(await res.json()).slice(0, SHOWN) });
  } catch (e) {
    if (e instanceof UnexpectedResponseError || e instanceof SyntaxError) return fail("unexpected", 502);
    return fail("unexpected", 502);
  }
}
