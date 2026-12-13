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

import { PIXEL_ARTS, parsePixel, pixelById } from "./pixelArt";

describe("pixel art avatars", () => {
  it("every grid is 16 x 16 and only uses colours from its palette", () => {
    for (const a of PIXEL_ARTS) {
      expect(a.grid).toHaveLength(16);
      for (const row of a.grid) {
        expect(row).toHaveLength(16);
        for (const ch of row) if (ch !== ".") expect(a.palette[ch], `${a.id} uses ${ch}`).toBeDefined();
      }
    }
  });
  it("has unique ids", () => expect(new Set(PIXEL_ARTS.map((a) => a.id)).size).toBe(PIXEL_ARTS.length));
  it("ignores an unknown id", () => {
    expect(parsePixel("nope")).toBeNull();
    expect(pixelById("lifter")?.label).toBe("Lifter");
    expect(parsePrefs(JSON.stringify({ pixel: "yogi" })).pixel).toBe("yogi");
    expect(parsePrefs(JSON.stringify({ pixel: "x" })).pixel).toBeNull();
  });
});
