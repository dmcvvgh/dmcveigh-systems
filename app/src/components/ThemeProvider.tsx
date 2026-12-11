"use client";
// Look settings (light / dark, accent colour, background, motion) and profile touches (name, avatar).
// Saved in this browser (localStorage) and applied as data-* attributes on <html>. The inline script
// in layout.tsx applies them before the first paint so the page does not flash the wrong colours.
import { createContext, useContext, useEffect, useState } from "react";
import { ACCENT_INFO, DEFAULT_PREFS, parsePrefs, type Prefs } from "@/lib/prefs";

export const STORAGE_KEY = "fct-theme";

/** The inline script: reads the saved settings and sets the attributes on <html>. Keep it in step with apply(). */
export const THEME_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}");var m=s.mode||"system";var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.dataset.mode=d?"dark":"light";e.dataset.accent=s.accent||"volt";e.dataset.bg=s.background||"glow";e.dataset.motion=s.motion===false?"off":"on";if(s.accent==="custom"&&s.custom){e.style.setProperty("--accent",s.custom.accent);e.style.setProperty("--accent-ink",s.custom.ink);e.style.setProperty("--burn",s.custom.burn);}}catch(_){}})();`;

function apply(p: Prefs) {
  const dark = p.mode === "dark" || (p.mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const e = document.documentElement;
  e.dataset.mode = dark ? "dark" : "light";
  e.dataset.accent = p.accent;
  e.dataset.bg = p.background;
  e.dataset.motion = p.motion ? "on" : "off";
  for (const v of ["--accent", "--accent-ink", "--burn"]) e.style.removeProperty(v);
  if (p.accent === "custom" && p.custom) {
    e.style.setProperty("--accent", p.custom.accent);
    e.style.setProperty("--accent-ink", p.custom.ink);
    e.style.setProperty("--burn", p.custom.burn);
  }
  // Keep the phone home-screen icon in step with the accent colour.
  const hex = p.accent === "custom" ? p.custom?.accent : ACCENT_INFO.find((a) => a.id === p.accent)?.swatch;
  const link = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  if (link && hex) link.href = `/api/app-icon?c=${hex.replace("#", "")}`;
}

interface ThemeValue {
  prefs: Prefs;
  update: (change: Partial<Prefs>) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Nothing the server renders depends on this (the app shows "Loading..." until sign-in is checked
  // in the browser), so reading the saved choice while creating the state is safe.
  const [prefs, setPrefs] = useState<Prefs>(() => (typeof localStorage === "undefined" ? DEFAULT_PREFS : parsePrefs(localStorage.getItem(STORAGE_KEY))));

  // On load, make the home-screen icon match the saved accent (the inline script only sets the page colours).
  useEffect(() => { apply(prefs); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // While "system" is chosen, follow the phone when it switches between light and dark.
  useEffect(() => {
    if (prefs.mode !== "system") return;
    const q = matchMedia("(prefers-color-scheme: dark)");
    const on = () => apply(prefs);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, [prefs]);

  const update = (change: Partial<Prefs>) => {
    const next = { ...prefs, ...change };
    setPrefs(next);
    apply(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* private mode: the choice just lasts until reload */ }
  };
  return <ThemeContext.Provider value={{ prefs, update }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(ThemeContext);
  if (!v) throw new Error("useTheme must be used inside ThemeProvider");
  return v;
}
