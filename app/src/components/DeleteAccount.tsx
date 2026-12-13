"use client";
// "Delete my account" with a typed confirmation. Removes the account, all rows in the database, and
// everything this browser kept, then returns to the sign-in screen.
import { useState } from "react";
import { messageOf } from "@/lib/errors";
import { canDelete, DELETE_WORD, deleteAccount } from "@/lib/deleteAccount";

export default function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      await deleteAccount();
      window.location.href = "/";
    } catch (e) {
      setBusy(false);
      setError(messageOf(e, "Could not delete the account. Nothing was removed."));
    }
  }

  return (
    <section className="card space-y-3" aria-label="Delete account">
      <h2 className="text-xl font-extrabold">Delete my account</h2>
      <p className="text-sm text-muted">Permanently removes your account and all of your meals, workouts, progress, plan and photos. This can&apos;t be undone.</p>
      {!open ? (
        <button type="button" className="btn-secondary w-full text-danger" onClick={() => setOpen(true)}>Delete my account…</button>
      ) : (
        <div className="space-y-3">
          <label className="label">
            Type {DELETE_WORD} to confirm
            <input className="field" value={typed} autoComplete="off" autoCapitalize="characters" onChange={(e) => setTyped(e.target.value)} />
          </label>
          {error && <div role="alert" className="alert">{error}</div>}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-secondary" disabled={busy} onClick={() => { setOpen(false); setTyped(""); setError(null); }}>Cancel</button>
            <button type="button" className="btn-danger" disabled={busy || !canDelete(typed)} onClick={run}>{busy ? "Deleting…" : "Delete everything"}</button>
          </div>
        </div>
      )}
    </section>
  );
}
