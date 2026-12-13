"use client";
// Customize: colours, background, the Today ring, motion, and a few profile touches. Saved in this browser.
import Link from "next/link";
import { ACCENT_INFO, AVATAR_COLORS, BACKGROUNDS, customFrom, DEFAULT_PREFS, MODES, RING_METRICS, RING_SIZES, RING_STROKE, type Prefs } from "@/lib/prefs";
import Avatar from "@/components/Avatar";
import ClearData from "@/components/ClearData";
import DeleteAccount from "@/components/DeleteAccount";
import DemoData from "@/components/DemoData";
import Ring from "@/components/Ring";
import { useTheme } from "@/components/ThemeProvider";

const LABELS: Record<string, string> = {
  system: "Auto", light: "Light", dark: "Dark", plain: "Plain", glow: "Glow", gradient: "Gradient",
  eaten: "Eaten", left: "Left today", week: "Week left", thin: "Thin", medium: "Medium", thick: "Thick",
};

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="mt-2 flex gap-1 rounded-full bg-card2 p-1">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}
            className={`min-h-11 flex-1 rounded-full px-2 text-sm font-bold ${value === o ? "bg-accent text-accent-ink" : "text-muted"}`}>
            {LABELS[o]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function CustomizeView() {
  const { prefs, update } = useTheme();
  const pickerValue = prefs.custom?.accent ?? "#8b5cf6";
  const set = <K extends keyof Prefs>(k: K) => (v: Prefs[K]) => update({ [k]: v } as Partial<Prefs>);

  return (
    <main className="page space-y-4">
      <h1 className="h1 rise">Customize</h1>
      <p className="rise text-sm text-muted" style={{ "--i": 1 } as React.CSSProperties}>Changes apply right away and are saved on this device.</p>

      <section className="card space-y-5 rise" style={{ "--i": 2 } as React.CSSProperties} aria-label="Profile">
        <h2 className="text-xl font-extrabold">Profile</h2>
        <div className="flex items-center gap-4">
          <Avatar email="" size={64} />
          <label className="label flex-1">
            Your name
            <input className="field" value={prefs.name} maxLength={24} placeholder="Shown in your greeting" onChange={(e) => update({ name: e.target.value })} />
          </label>
        </div>
        <fieldset>
          <legend className="label">Avatar colour</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {AVATAR_COLORS.map((c) => (
              <button key={c} type="button" aria-label={c === "accent" ? "Match my accent colour" : `Avatar colour ${c}`} aria-pressed={prefs.avatar === c} onClick={() => update({ avatar: c })}
                className={`h-11 w-11 rounded-full border-4 ${prefs.avatar === c ? "border-ink" : "border-card2"} ${c === "accent" ? "bg-accent" : ""}`} style={c === "accent" ? undefined : { background: c }} />
            ))}
          </div>
        </fieldset>
      </section>

      <section className="card space-y-5 rise" style={{ "--i": 3 } as React.CSSProperties} aria-label="Colours">
        <h2 className="text-xl font-extrabold">Colours</h2>
        <Segmented label="Mode" value={prefs.mode} options={MODES} onChange={set("mode")} />
        <fieldset>
          <legend className="label">Accent colour</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {ACCENT_INFO.map((a) => (
              <button key={a.id} type="button" aria-label={a.label} aria-pressed={prefs.accent === a.id} onClick={() => update({ accent: a.id })}
                className={`h-11 w-11 rounded-full border-4 ${prefs.accent === a.id ? "border-ink" : "border-card2"}`} style={{ background: a.swatch }} />
            ))}
          </div>
          <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
            <input type="color" aria-label="Pick your own accent colour" value={pickerValue}
              onChange={(e) => { const c = customFrom(e.target.value); if (c) update({ accent: "custom", custom: c }); }}
              className={`h-12 w-16 cursor-pointer rounded-xl border-4 bg-transparent p-0 ${prefs.accent === "custom" ? "border-ink" : "border-card2"}`} />
            Pick your own colour
          </label>
        </fieldset>
        <Segmented label="Background" value={prefs.background} options={BACKGROUNDS} onChange={set("background")} />
      </section>

      <section className="card space-y-5 rise" style={{ "--i": 4 } as React.CSSProperties} aria-label="Today ring">
        <h2 className="text-xl font-extrabold">Today ring</h2>
        <Ring key={`${prefs.ringMetric}-${prefs.ringSize}`} value={62} goal={100} size={120} stroke={Math.round(RING_STROKE[prefs.ringSize] * 0.6)} label="Preview of the Today ring">
          <b className="text-2xl font-extrabold">62%</b>
        </Ring>
        <Segmented label="Shows" value={prefs.ringMetric} options={RING_METRICS} onChange={set("ringMetric")} />
        <Segmented label="Thickness" value={prefs.ringSize} options={RING_SIZES} onChange={set("ringSize")} />
      </section>

      <section className="card space-y-3 rise" style={{ "--i": 5 } as React.CSSProperties} aria-label="Motion">
        <h2 className="text-xl font-extrabold">Motion</h2>
        <button type="button" role="switch" aria-checked={prefs.motion} onClick={() => update({ motion: !prefs.motion })}
          className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-card2 px-4 text-left font-bold">
          Animations
          <span className={`h-7 w-12 rounded-full p-1 ${prefs.motion ? "bg-accent" : "bg-line"}`}>
            <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${prefs.motion ? "translate-x-5" : ""}`} />
          </span>
        </button>
        <p className="text-xs text-muted">Rings, bars and numbers fill in, and cards slide up. Turn off if you prefer a still screen.</p>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn-secondary" onClick={() => update(DEFAULT_PREFS)}>Reset all</button>
        <Link href="/" className="btn-primary">Back to Today</Link>
      </div>

      <ClearData />
      <DeleteAccount />
      <DemoData />
    </main>
  );
}
