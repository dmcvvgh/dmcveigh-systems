import { describe, expect, it } from "vitest";
import { ACCESSORIES, DEFAULT_SPRITE, HAIRS, parseSprite, PRESETS, randomSprite } from "./sprite";
import { DEFAULT_PREFS, parsePrefs } from "./prefs";

describe("parseSprite", () => {
  it("returns null when nothing is saved", () => {
    expect(parseSprite(undefined)).toBeNull();
    expect(parseSprite("hello")).toBeNull();
  });
  it("keeps good parts and repairs bad ones", () => {
    const s = parseSprite({ hair: "mohawk", skin: "not-a-colour", accessory: "jetpack", outfitColor: "#FF6A3D" });
    expect(s).toMatchObject({ hair: "mohawk", skin: DEFAULT_SPRITE.skin, accessory: "none", outfitColor: "#ff6a3d" });
  });
  it("accepts every preset unchanged", () => {
    for (const p of PRESETS) expect(parseSprite(p.sprite)).toEqual(p.sprite);
  });
});

describe("randomSprite", () => {
  it("is valid at both ends of the random range", () => {
    for (const r of [0, 0.999999]) {
      const s = randomSprite(() => r);
      expect(HAIRS).toContain(s.hair);
      expect(ACCESSORIES).toContain(s.accessory);
      expect(parseSprite(s)).toEqual(s);
    }
  });
});

describe("sprite in prefs", () => {
  it("defaults to the letter avatar", () => expect(DEFAULT_PREFS.sprite).toBeNull());
  it("is saved and read back", () => {
    const p = parsePrefs(JSON.stringify({ sprite: PRESETS[0].sprite }));
    expect(p.sprite).toEqual(PRESETS[0].sprite);
  });
  it("ignores a damaged sprite", () => expect(parsePrefs(JSON.stringify({ sprite: 5 })).sprite).toBeNull());
});
