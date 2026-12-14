"use client";
// The round profile button: your character, or the first letter of your name (or email), on your chosen colour.
import { inkFor } from "@/lib/prefs";
import { pixelById } from "@/lib/pixelArt";
import PixelAvatar from "./PixelAvatar";
import Sprite from "./Sprite";
import { useTheme } from "./ThemeProvider";

export default function Avatar({ email, size = 44 }: { email: string; size?: number }) {
  const { prefs } = useTheme();
  const letter = (prefs.name.trim() || email).charAt(0) || "?";
  const pixel = pixelById(prefs.pixel);
  const own = prefs.avatar !== "accent";
  return (
    <span
      className={`grid place-items-center overflow-hidden rounded-full font-extrabold uppercase ${own ? "" : "bg-accent text-accent-ink"}`}
      style={{ width: size, height: size, fontSize: size * 0.4, ...(own ? { background: prefs.avatar, color: inkFor(prefs.avatar) } : {}) }}
    >
      {pixel ? <PixelAvatar art={pixel} size={size} /> : prefs.sprite ? <Sprite s={prefs.sprite} size={size} /> : letter}
    </span>
  );
}
