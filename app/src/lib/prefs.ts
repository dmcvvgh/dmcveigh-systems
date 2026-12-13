// Look and profile settings saved in this browser. Pure helpers, so they are easy to test.
import { parsePixel } from "./pixelArt";
import { parseSprite, type Sprite } from "./sprite";

export const MODES = ["system", "light", "dark"] as const;
export const BACKGROUNDS = ["plain", "glow", "gradient"] as const;
export const RING_METRICS = ["eaten", "left", "week"] as const;
export const RING_SIZES = ["thin", "medium", "thick"] as const;
export const AVATAR_COLORS = ["accent", "#ff6a3d", "#2f7bff", "#e8369a", "#8b5cf6", "#14b8a6", "#f5a524", "#ef4444"] as const;
export const ACCENT_IDS = ["volt", "ocean", "ember", "pulse", "mint", "violet", "gold", "custom"] as const;

export type Mode = (typeof MODES)[number];
export type Background = (typeof BACKGROUNDS)[number];
export type RingMetric = (typeof RING_METRICS)[number];
export type RingSize = (typeof RING_SIZES)[number];
export type AccentId = (typeof ACCENT_IDS)[number];

export interface CustomColor { accent: string; ink: string; burn: string }

export interface Prefs {
  mode: Mode;
  accent: AccentId;
  custom: CustomColor | null;
  background: Background;
  motion: boolean;
  ringMetric: RingMetric;
  ringSize: RingSize;
  name: string;
  avatar: string; // "accent" or a #rrggbb colour (the circle behind the letter or character)
  sprite: Sprite | null; // a character instead of a letter, or null for the letter
  pixel: string | null; // id of a pixel-art avatar (lib/pixelArt.ts); wins over the character
}

export const DEFAULT_PREFS: Prefs = {
  mode: "system", accent: "volt", custom: null, background: "glow", motion: true,
  ringMetric: "eaten", ringSize: "medium", name: "", avatar: "accent", sprite: null, pixel: null,
};

export const RING_STROKE: Record<RingSize, number> = { thin: 9, medium: 18, thick: 28 };

const HEX = /^#[0-9a-f]{6}$/i;
const pick = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

function rgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}
function toHex([r, g, b]: number[]): string {
  return "#" + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
}

/** Dark text on a light colour and white text on a dark one, so text on a button stays readable. */
export function inkFor(hex: string): string {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.4 ? "#14140f" : "#ffffff";
}

/** A second colour for "burned": the accent's hue turned half way round the colour wheel. */
export function complementOf(hex: string): string {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = ((h * 60 + 180) % 360 + 360) % 360;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const sat = Math.max(s, 0.65), light = Math.min(Math.max(l, 0.5), 0.62);
  const c = (1 - Math.abs(2 * light - 1)) * sat, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = light - c / 2;
  const [r1, g1, b1] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return toHex([(r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255]);
}

export function customFrom(hex: string): CustomColor | null {
  return HEX.test(hex) ? { accent: hex.toLowerCase(), ink: inkFor(hex), burn: complementOf(hex) } : null;
}

/** Reads saved text and fixes anything damaged, so a bad value can never break the page. */
export function parsePrefs(raw: string | null): Prefs {
  let s: Record<string, unknown> = {};
  try { s = JSON.parse(raw ?? "{}") ?? {}; } catch { /* use the defaults */ }
  const custom = typeof s.custom === "object" && s.custom ? customFrom(String((s.custom as CustomColor).accent)) : null;
  const accent = pick(ACCENT_IDS, s.accent, "volt");
  return {
    mode: pick(MODES, s.mode, "system"),
    accent: accent === "custom" && !custom ? "volt" : accent,
    custom,
    background: pick(BACKGROUNDS, s.background, "glow"),
    motion: s.motion !== false,
    ringMetric: pick(RING_METRICS, s.ringMetric, "eaten"),
    ringSize: pick(RING_SIZES, s.ringSize, "medium"),
    name: typeof s.name === "string" ? s.name.slice(0, 24) : "",
    avatar: s.avatar === "accent" || (typeof s.avatar === "string" && HEX.test(s.avatar)) ? (s.avatar as string) : "accent",
    sprite: parseSprite(s.sprite),
    pixel: parsePixel(s.pixel),
  };
}

export function greeting(hour: number, name: string): string {
  const part = hour < 5 ? "Hey" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return name.trim() ? `${part}, ${name.trim()}` : part;
}

export const ACCENT_INFO: { id: Exclude<AccentId, "custom">; label: string; swatch: string }[] = [
  { id: "volt", label: "Volt", swatch: "#c6f432" },
  { id: "ocean", label: "Ocean", swatch: "#2f7bff" },
  { id: "ember", label: "Ember", swatch: "#ff6a3d" },
  { id: "pulse", label: "Pulse", swatch: "#e8369a" },
  { id: "mint", label: "Mint", swatch: "#2dd4a7" },
  { id: "violet", label: "Violet", swatch: "#8b5cf6" },
  { id: "gold", label: "Gold", swatch: "#fbbf24" },
];
