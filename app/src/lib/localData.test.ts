import { describe, expect, it } from "vitest";
import { clearAppStorage, isAppKey } from "./localData";

function fakeStorage(data: Record<string, string>) {
  const map = new Map(Object.entries(data));
  return {
    get length() { return map.size; },
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => { map.delete(k); },
    keys: () => [...map.keys()],
  };
}

describe("local data", () => {
  it("recognises this app's keys", () => {
    for (const k of ["fct-theme", "fct.v1.meal-plan", "fct.v1.progress-photos", "fct.v1.profile"]) expect(isAppKey(k)).toBe(true);
    expect(isAppKey("other-app")).toBe(false);
    expect(isAppKey("fctx")).toBe(false);
  });
  it("clears only this app's keys", () => {
    const s = fakeStorage({ "fct-theme": "{}", "fct.v1.meal-plan": "{}", "fct.v1.progress-photos": "[]", other: "keep" });
    expect(clearAppStorage(s)).toBe(3);
    expect(s.keys()).toEqual(["other"]);
  });
});
