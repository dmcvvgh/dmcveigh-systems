"use client";
// Example workouts: pick Body weight or Gym, then a body part, then see exercises. "Log it" opens the
// Log a workout form with the exercise already filled in.
import Link from "next/link";
import { useState } from "react";
import { EXERCISES, PARTS, STYLES, type Part, type Style } from "@/lib/exercises";

export default function WorkoutIdeas() {
  const [style, setStyle] = useState<Style | null>(null);
  const [part, setPart] = useState<Part | null>(null);
  const list = style && part ? EXERCISES[style][part] : [];
  const partLabel = PARTS.find((p) => p.id === part)?.label.toLowerCase();

  return (
    <main className="page space-y-4">
      <h1 className="h1 rise">Workout ideas</h1>

      <section className="space-y-2 rise" style={{ "--i": 1 } as React.CSSProperties} aria-label="Where do you train">
        <h2 className="label">1. Where are you training?</h2>
        <div className="grid grid-cols-2 gap-3">
          {STYLES.map((s) => (
            <button key={s.id} type="button" aria-pressed={style === s.id} onClick={() => setStyle(s.id)}
              className={`press rounded-3xl p-4 text-left ${style === s.id ? "bg-accent text-accent-ink" : "bg-card"}`}>
              <b className="block text-xl font-extrabold">{s.label}</b>
              <span className={`text-sm ${style === s.id ? "" : "text-muted"}`}>{s.blurb}</span>
            </button>
          ))}
        </div>
      </section>

      {style && (
        <section className="space-y-2 rise" aria-label="Body part">
          <h2 className="label">2. Which body part?</h2>
          <div className="grid grid-cols-3 gap-2">
            {PARTS.map((p) => (
              <button key={p.id} type="button" aria-pressed={part === p.id} onClick={() => setPart(p.id)}
                className={`btn min-h-14 ${part === p.id ? "bg-accent text-accent-ink" : "bg-card2 text-ink"}`}>
                {p.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {style && part && (
        <section className="space-y-3" aria-label="Exercises" key={`${style}-${part}`}>
          <h2 className="text-xl font-extrabold">{STYLES.find((s) => s.id === style)?.label} {partLabel}</h2>
          <ul className="space-y-3">
            {list.map((e, i) => (
              <li key={e.name} className="card rise space-y-2" style={{ "--i": i } as React.CSSProperties}>
                <div className="flex items-start justify-between gap-3">
                  <b className="text-lg font-extrabold leading-tight">{e.name}</b>
                  <span className="shrink-0 rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent-fg">{e.sets}</span>
                </div>
                <p className="text-sm text-muted">{e.tip}</p>
                <Link href={`/log-workout?exercise=${encodeURIComponent(e.name)}`} className="btn-secondary min-h-11 w-full">Log it</Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted">Ideas to start from, not medical advice. Start light, warm up first, and stop if something hurts.</p>
        </section>
      )}

      {!style && <p className="card text-sm text-muted">Pick where you train to see ideas for each body part.</p>}
    </main>
  );
}
