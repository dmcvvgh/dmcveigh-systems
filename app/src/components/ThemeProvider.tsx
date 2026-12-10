"use client";
// Light / dark mode and the accent colour theme. The choice is saved in this browser (localStorage)
// and applied as data-mode and data-accent on <html>. The inline script in layout.tsx applies it
// before the first paint so the page does not flash the wrong colours.
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export const MODES = ["system", "light", "dark"] as const;
export const ACCENTS = [
  { id: "volt", label: "Volt", swatch: "#c6f432" },
  { id: "ocean", label: "Ocean", swatch: "#2f7bff" },
  { id: "ember", label: "Ember", swatch: "#ff6a3d" },
  { id: "pulse", label: "Pulse", swatch: "#e8369a" },
] as const;
export type Mode = (typeof MODES)[number];
export type AccentId = (typeof ACCENTS)[number]["id"];

export const STORAGE_KEY = "fct-theme";

/** The text of the inline script: reads the saved choice and sets the attributes on <html>. */
export const THEME_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}");var m=s.mode||"system";var a=s.accent||"volt";var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.dataset.mode=d?"dark":"light";e.dataset.accent=a;}catch(_){}})();`;

interface ThemeValue {
  mode: Mode;
  accent: AccentId;
  setMode: (m: Mode) => void;
  setAccent: (a: AccentId) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

function readSaved(): { mode: Mode; accent: AccentId } {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return {
      mode: MODES.includes(s.mode) ? s.mode : "system",
      accent: ACCENTS.some((a) => a.id === s.accent) ? s.accent : "volt",
    };
  } catch {
    return { mode: "system", accent: "volt" };
  }
}

function apply(mode: Mode, accent: AccentId) {
  const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.mode = dark ? "dark" : "light";
  document.documentElement.dataset.accent = accent;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Nothing the server renders depends on these (the app shows "Loading..." until sign-in is
  // checked in the browser), so reading the saved choice while creating the state is safe.
  const [mode, setModeState] = useState<Mode>(() => (typeof localStorage === "undefined" ? "system" : readSaved().mode));
  const [accent, setAccentState] = useState<AccentId>(() => (typeof localStorage === "undefined" ? "volt" : readSaved().accent));

  // While "system" is chosen, follow the phone when it switches between light and dark.
  useEffect(() => {
    if (mode !== "system") return;
    const q = matchMedia("(prefers-color-scheme: dark)");
    const on = () => apply("system", accent);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, [mode, accent]);

  const save = useCallback((m: Mode, a: AccentId) => {
    apply(m, a);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode: m, accent: a })); } catch { /* private mode: the choice just lasts until reload */ }
  }, []);

  const value: ThemeValue = {
    mode,
    accent,
    setMode: (m) => { setModeState(m); save(m, accent); },
    setAccent: (a) => { setAccentState(a); save(mode, a); },
  };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(ThemeContext);
  if (!v) throw new Error("useTheme must be used inside ThemeProvider");
  return v;
}
