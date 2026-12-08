import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const call = (q: string) => GET(new Request(`http://localhost/api/food?q=${encodeURIComponent(q)}`));
const good = { products: [{ product_name: "Banana", brands: "Dole", nutriments: { "energy-kcal_100g": 89 } }] };

afterEach(() => vi.unstubAllGlobals());

describe("GET /api/food", () => {
  it("returns just the fields we need", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(good))));
    const res = await call("banana");
    expect(res.status).toBe(200);
    expect((await res.json()).results[0]).toMatchObject({ name: "Banana", caloriesPer100g: 89 });
  });
  it("rejects a search that is too short without calling the API", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const res = await call("a");
    expect(res.status).toBe(400);
    expect(f).not.toHaveBeenCalled();
  });
  it("API down (network error) -> 502 unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unavailable"]);
  });
  it("API down (server error) -> 502 unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("oops", { status: 503 })));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unavailable"]);
  });
  it("API slow (timeout) -> 504 slow", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError")));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([504, "slow"]);
  });
  it("unexpected answer -> 502 unexpected", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ hello: "world" }))));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unexpected"]);
  });
  it("answer that is not JSON -> 502 unexpected", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>")));
    const res = await call("banana");
    expect([res.status, (await res.json()).error]).toEqual([502, "unexpected"]);
  });
});
