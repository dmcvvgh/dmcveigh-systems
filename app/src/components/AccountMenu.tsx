"use client";
// Top-right round button. Opens a sheet with the look settings (light / dark and the accent colour)
// and Sign out.
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ACCENTS, MODES, useTheme } from "./ThemeProvider";

const MODE_LABEL = { system: "Auto", light: "Light", dark: "Dark" } as const;

export default function AccountMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const { mode, accent, setMode, setAccent } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" aria-label="Account and look" aria-haspopup="dialog" onClick={() => setOpen(true)}
        className="grid h-11 w-11 place-items-center rounded-full bg-accent text-base font-extrabold uppercase text-accent-ink">
        {email.charAt(0) || "?"}
      </button>
      {open && (
        <div className="fixed inset-0 z-30 flex items-end bg-black/60" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Account and look" onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full max-w-md space-y-5 rounded-t-3xl bg-card p-5 pb-8">
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-sm text-muted">Signed in as <b className="text-ink">{email}</b></p>
              <button type="button" className="btn-secondary min-h-11" onClick={() => setOpen(false)}>Done</button>
            </div>

            <fieldset>
              <legend className="label">Mode</legend>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-full bg-card2 p-1">
                {MODES.map((m) => (
                  <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
                    className={`min-h-11 rounded-full text-sm font-bold ${mode === m ? "bg-accent text-accent-ink" : "text-muted"}`}>
                    {MODE_LABEL[m]}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="label">Colour</legend>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {ACCENTS.map((a) => (
                  <button key={a.id} type="button" aria-pressed={accent === a.id} onClick={() => setAccent(a.id)}
                    className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border-2 text-xs font-bold ${accent === a.id ? "border-ink" : "border-transparent bg-card2"}`}>
                    <span className="h-6 w-6 rounded-full" style={{ background: a.swatch }} />
                    {a.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <button type="button" className="btn-secondary w-full" onClick={() => supabase().auth.signOut()}>Sign out</button>
          </div>
        </div>
      )}
    </>
  );
}
