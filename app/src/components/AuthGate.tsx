"use client";
// Shows the sign-in screen until someone is signed in, then the app. This only decides what the
// screen shows; the real protection is row level security in the database.
import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import AccountMenu from "./AccountMenu";
import BottomNav from "./BottomNav";
import { Wordmark } from "./Logo";

const field = "field";
const primary = "btn-primary";
const secondary = "btn-secondary";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined); // undefined = still checking

  useEffect(() => {
    const db = supabase();
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <p className="p-4 text-sm text-muted">Loading...</p>;
  if (!session) return <SignIn />;
  return (
    <>
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-4 pb-1 pt-4">
        <Link href="/" aria-label="Macro, home"><Wordmark className="h-7 w-auto" /></Link>
        <AccountMenu email={session.user.email ?? ""} />
      </header>
      {children}
      <BottomNav />
    </>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function go(mode: "in" | "up") {
    setMessage(null);
    if (!email.trim() || !password) { setMessage("Enter your email and password."); return; }
    setBusy(true);
    const auth = supabase().auth;
    const { data, error } =
      mode === "in"
        ? await auth.signInWithPassword({ email: email.trim(), password })
        : await auth.signUp({ email: email.trim(), password });
    setBusy(false);
    if (error) setMessage(error.message);
    else if (mode === "up" && !data.session) setMessage("Account created. Check your email to confirm it, then sign in.");
  }

  return (
    <main className="page pt-12">
      <h1 className="rise"><Wordmark animated className="h-10 w-auto" /></h1>
      <p className="rise mt-1 text-sm font-semibold uppercase tracking-[0.2em] text-accent-fg" style={{ "--i": 3 } as React.CSSProperties}>Macro Motion</p>
      <p className="mt-4 text-base text-muted">Sign in to see your own meals and workouts.</p>
      {message && <div role="alert" className="alert mt-3">{message}</div>}
      <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); go("in"); }}>
        <label className="label">
          Email
          <input className={field} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="label">
          Password
          <input className={field} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <div className="flex gap-2">
          <button type="submit" disabled={busy} className={`${primary} flex-1`}>Sign in</button>
          <button type="button" disabled={busy} className={`${secondary} flex-1`} onClick={() => go("up")}>Create account</button>
        </div>
      </form>
    </main>
  );
}
