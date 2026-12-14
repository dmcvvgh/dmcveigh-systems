"use client";
// Workouts: ideas to start from, and the history of what you have logged.
import { useState } from "react";
import WorkoutIdeas from "./WorkoutIdeas";
import WorkoutLog from "./WorkoutLog";

export default function WorkoutsView() {
  const [tab, setTab] = useState<"ideas" | "log">("ideas");
  return (
    <main className="page space-y-4">
      <h1 className="h1 rise">Workouts</h1>
      <div role="tablist" aria-label="Workouts" className="grid grid-cols-2 gap-1 rounded-full bg-card p-1">
        {([["ideas", "Ideas"], ["log", "Log"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`min-h-11 rounded-full text-sm font-bold ${tab === id ? "bg-accent text-accent-ink" : "text-muted"}`}>{label}</button>
        ))}
      </div>
      {tab === "ideas" ? <WorkoutIdeas /> : <WorkoutLog />}
    </main>
  );
}
