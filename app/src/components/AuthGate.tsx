"use client";
// Shows the sign-in screen until someone is signed in, then the app. This only decides what the
// screen shows; the real protection is row level security in the database.
import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const field = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base";
const primary = "min-h-12 rounded-xl bg-green-700 px-4 font-semibold text-white";
const secondary = "min-h-12 rounded-xl bg-gray-200 px-4 font-semibold text-gray-900";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined); // undefined = still checking

  useEffect(() => {
    const db = supabase();
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <p className="p-4 text-sm text-gray-600">Loading...</p>;
  if (!session) return <SignIn />;
  return (
    <>
      <div className="flex items-center justify-between gap-2 bg-gray-100 px-4 py-2 text-xs text-gray-700">
        <span className="truncate">Signed in as {session.user.email}</span>
        <button className="min-h-8 rounded-lg px-2 font-semibold underline" onClick={() => supabase().auth.signOut()}>Sign out</button>
      </div>
      {children}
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
    <main className="mx-auto max-w-sm p-4">
      <h1 className="text-xl font-semibold">Fitness and Calorie Tracker</h1>
      <p className="mt-1 text-sm text-gray-600">Sign in to see your own meals and workouts.</p>
      {message && <div role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{message}</div>}
      <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); go("in"); }}>
        <label className="block text-sm font-medium">
          Email
          <input className={field} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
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
