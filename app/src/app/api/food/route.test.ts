import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const call = (q: string) => GET(new Request(`http://localhost/api/food?q=${encodeURIComponent(q)}`));
const good = { products: [{ product_name: "Banana", lang: "en", brands: "Dole", nutriments: { "energy-kcal_100g": 89 } }] };

afterEach(() => vi.unstubAllGlobals());

describe("Food lookup route (on the Add meal by hand page)", () => {
  it("S1-AC9: food lookup returns just the name and calories per 100 g", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(good))));
    const res = await call("banana");
    expect(res.status).toBe(200);
    expect((await res.json()).results[0]).toMatchObject({ name: "Banana", caloriesPer100g: 89 });
  });
  it("S1-AC9: rejects a one-letter search without calling the food API", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const res = await call("a");
    expect(res.status).toBe(400);
    expect(f).not.toHaveBeenCalled();
  });
  it("S1-AC9: says the lookup is unavailable (502) when the food API cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unavailable"]);
  });
  it("S1-AC9: says the lookup is unavailable (502) when the food API has a server error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("oops", { status: 503 })));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unavailable"]);
  });
  it("S1-AC9: says the lookup is slow (504) when the food API times out", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError")));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([504, "slow"]);
  });
  it("S1-AC9: says the answer was unexpected (502) when the food API sends the wrong shape", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ hello: "world" }))));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unexpected"]);
  });
  it("S1-AC9: says the answer was unexpected (502) when the food API sends something that is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>")));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unexpected"]);
  });
});
