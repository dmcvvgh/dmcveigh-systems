// Profile sprites: a little character built from parts (skin, hair, outfit, accessory, face).
// Pure helpers so the choices can be checked and tested without drawing anything.
export const SKINS = ["#ffdbb4", "#f1c27d", "#d9a066", "#b57b50", "#8d5524", "#5c3a21"] as const;
export const HAIR_COLORS = ["#1b1b1b", "#4a2f1b", "#a0522d", "#e6c35c", "#d94a4a", "#7c5cff", "#2ec4b6", "#f4f4f4"] as const;
export const OUTFIT_COLORS = ["#c6f432", "#2f7bff", "#ff6a3d", "#e8369a", "#8b5cf6", "#14b8a6", "#fbbf24", "#2a2a2a"] as const;
export const HAIRS = ["short", "spiky", "bun", "long", "mohawk", "curly", "bald"] as const;
export const OUTFITS = ["tee", "tank", "hoodie", "jersey"] as const;
export const ACCESSORIES = ["none", "headband", "shades", "cap", "headphones", "bandana"] as const;
export const FACES = ["smile", "grin", "cool", "wink"] as const;

export type Hair = (typeof HAIRS)[number];
export type Outfit = (typeof OUTFITS)[number];
export type Accessory = (typeof ACCESSORIES)[number];
export type Face = (typeof FACES)[number];

export interface Sprite {
  skin: string; hair: Hair; hairColor: string; outfit: Outfit; outfitColor: string; accessory: Accessory; face: Face;
}

export const DEFAULT_SPRITE: Sprite = {
  skin: SKINS[1], hair: "short", hairColor: HAIR_COLORS[1], outfit: "tee", outfitColor: OUTFIT_COLORS[0], accessory: "none", face: "smile",
};

/** Ready-made characters to start from; every part can be changed afterwards. */
export const PRESETS: { id: string; label: string; sprite: Sprite }[] = [
  { id: "runner", label: "Runner", sprite: { skin: SKINS[1], hair: "short", hairColor: HAIR_COLORS[1], outfit: "tank", outfitColor: OUTFIT_COLORS[2], accessory: "headband", face: "grin" } },
  { id: "lifter", label: "Lifter", sprite: { skin: SKINS[4], hair: "bald", hairColor: HAIR_COLORS[0], outfit: "tank", outfitColor: OUTFIT_COLORS[1], accessory: "none", face: "cool" } },
  { id: "yogi", label: "Yogi", sprite: { skin: SKINS[2], hair: "bun", hairColor: HAIR_COLORS[0], outfit: "tee", outfitColor: OUTFIT_COLORS[5], accessory: "none", face: "smile" } },
  { id: "cyclist", label: "Cyclist", sprite: { skin: SKINS[0], hair: "long", hairColor: HAIR_COLORS[3], outfit: "jersey", outfitColor: OUTFIT_COLORS[3], accessory: "shades", face: "smile" } },
  { id: "boxer", label: "Boxer", sprite: { skin: SKINS[3], hair: "mohawk", hairColor: HAIR_COLORS[4], outfit: "hoodie", outfitColor: OUTFIT_COLORS[7], accessory: "bandana", face: "cool" } },
  { id: "coach", label: "Coach", sprite: { skin: SKINS[5], hair: "curly", hairColor: HAIR_COLORS[0], outfit: "hoodie", outfitColor: OUTFIT_COLORS[0], accessory: "headphones", face: "wink" } },
  { id: "sprinter", label: "Sprinter", sprite: { skin: SKINS[2], hair: "spiky", hairColor: HAIR_COLORS[5], outfit: "jersey", outfitColor: OUTFIT_COLORS[6], accessory: "cap", face: "grin" } },
  { id: "rookie", label: "Rookie", sprite: { skin: SKINS[0], hair: "spiky", hairColor: HAIR_COLORS[2], outfit: "tee", outfitColor: OUTFIT_COLORS[4], accessory: "none", face: "wink" } },
];

const HEX = /^#[0-9a-f]{6}$/i;
const pick = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);
const hex = (v: unknown, fallback: string) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : fallback);

/** Reads a saved sprite and fixes anything damaged. Returns null when no sprite is saved (the letter avatar is used). */
export function parseSprite(raw: unknown): Sprite | null {
  if (typeof raw !== "object" || raw === null) return null;
  const s = raw as Record<string, unknown>;
  return {
    skin: hex(s.skin, DEFAULT_SPRITE.skin),
    hair: pick(HAIRS, s.hair, DEFAULT_SPRITE.hair),
    hairColor: hex(s.hairColor, DEFAULT_SPRITE.hairColor),
    outfit: pick(OUTFITS, s.outfit, DEFAULT_SPRITE.outfit),
    outfitColor: hex(s.outfitColor, DEFAULT_SPRITE.outfitColor),
    accessory: pick(ACCESSORIES, s.accessory, DEFAULT_SPRITE.accessory),
    face: pick(FACES, s.face, DEFAULT_SPRITE.face),
  };
}

/** A random character. `rand` returns a number in [0, 1); pass a fixed one in tests. */
export function randomSprite(rand: () => number = Math.random): Sprite {
  const one = <T,>(list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
  return {
    skin: one(SKINS), hair: one(HAIRS), hairColor: one(HAIR_COLORS), outfit: one(OUTFITS),
    outfitColor: one(OUTFIT_COLORS), accessory: one(ACCESSORIES), face: one(FACES),
  };
}
