"use client";
// Top-right round button. Opens a sheet with quick look settings, links, and Sign out.
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ACCENT_INFO, MODES } from "@/lib/prefs";
import Avatar from "./Avatar";
import { useTheme } from "./ThemeProvider";

const MODE_LABEL = { system: "Auto", light: "Light", dark: "Dark" } as const;

export default function AccountMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const { prefs, update } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" aria-label="Account and look" aria-haspopup="dialog" onClick={() => setOpen(true)} className="press rounded-full">
        <Avatar email={email} />
      </button>
      {open && (
        <div className="fixed inset-0 z-30 flex items-end bg-black/60" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Account and look" onClick={(e) => e.stopPropagation()}
            className="rise mx-auto max-h-[90vh] w-full max-w-md space-y-5 overflow-y-auto rounded-t-3xl bg-card p-5 pb-8">
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-sm text-muted">Signed in as <b className="text-ink">{email}</b></p>
              <button type="button" className="btn-secondary min-h-11" onClick={() => setOpen(false)}>Done</button>
            </div>

            <fieldset>
              <legend className="label">Mode</legend>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-full bg-card2 p-1">
                {MODES.map((m) => (
                  <button key={m} type="button" aria-pressed={prefs.mode === m} onClick={() => update({ mode: m })}
                    className={`min-h-11 rounded-full text-sm font-bold ${prefs.mode === m ? "bg-accent text-accent-ink" : "text-muted"}`}>
                    {MODE_LABEL[m]}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="label">Colour</legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {ACCENT_INFO.map((a) => (
                  <button key={a.id} type="button" aria-label={a.label} aria-pressed={prefs.accent === a.id} onClick={() => update({ accent: a.id })}
                    className={`h-11 w-11 rounded-full border-4 ${prefs.accent === a.id ? "border-ink" : "border-card2"}`} style={{ background: a.swatch }} />
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-2">
              <Link href="/customize" onClick={() => setOpen(false)} className="btn-primary">Customize</Link>
              <Link href="/progress-photos" onClick={() => setOpen(false)} className="btn-secondary">Progress photos</Link>
            </div>
            <button type="button" className="btn-secondary w-full" onClick={() => supabase().auth.signOut()}>Sign out</button>
          </div>
        </div>
      )}
    </>
  );
}
