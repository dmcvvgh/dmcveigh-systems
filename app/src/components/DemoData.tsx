"use client";
// Tucked at the very bottom of Customize, collapsed. Loads made-up practice data for demos.
import { useState } from "react";
import { messageOf } from "@/lib/errors";
import { buildDemoData } from "@/lib/demoData";
import { loadDemoDataDb } from "@/lib/db";

export default function DemoData() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      await loadDemoDataDb(buildDemoData(new Date()));
      window.location.href = "/";
    } catch (e) {
      setBusy(false);
      setError(messageOf(e, "Could not load the demo data."));
    }
  }

  return (
    <details className="pt-2 text-xs text-muted">
      <summary className="cursor-pointer select-none py-2 text-center opacity-70">More</summary>
      <div className="card space-y-3">
        <h2 className="text-base font-extrabold text-ink">Demo data</h2>
        <p>Fills an empty account with a sample profile, two weeks of meals and workouts, and a few weigh-ins, so every screen has something to show. It only works on an account with no entries, so use &ldquo;Clear all data&rdquo; above first if needed.</p>
        {error && <div role="alert" className="alert">{error}</div>}
        <button type="button" className="btn-secondary w-full" disabled={busy} onClick={run}>{busy ? "Loading…" : "Load demo data"}</button>
      </div>
    </details>
  );
}
