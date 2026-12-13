"use client";
// "Clear all data": wipes everything logged (meals, workouts, progress, profile, plan, photos) but
// keeps the account and the look settings. Handy before loading the demo data again.
import { useState } from "react";
import { clearAllDataDb } from "@/lib/db";
import { messageOf } from "@/lib/errors";
import { clearLoggedStorage } from "@/lib/localData";

export default function ClearData() {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      await clearAllDataDb();
      try { clearLoggedStorage(window.localStorage); } catch { /* storage blocked: nothing to clear */ }
      window.location.href = "/";
    } catch (e) {
      setBusy(false);
      setError(messageOf(e, "Could not clear your data. Nothing was changed."));
    }
  }

  return (
    <section className="card space-y-3" aria-label="Clear all data">
      <h2 className="text-xl font-extrabold">Clear all data</h2>
      <p className="text-sm text-muted">Removes every meal, workout, weigh-in, goal, plan and photo, and sends you back to set-up. Your account and look settings stay.</p>
      {!confirming ? (
        <button type="button" className="btn-secondary w-full" onClick={() => setConfirming(true)}>Clear all data…</button>
      ) : (
        <div className="space-y-3">
          {error && <div role="alert" className="alert">{error}</div>}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-secondary" disabled={busy} onClick={() => { setConfirming(false); setError(null); }}>Cancel</button>
            <button type="button" className="btn-danger" disabled={busy} onClick={run}>{busy ? "Clearing…" : "Yes, clear it"}</button>
          </div>
        </div>
      )}
    </section>
  );
}
