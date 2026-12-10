// One shared connection to Supabase. It uses only the URL and the *publishable* key, which are safe
// in the browser because row level security (architecture/policies.sql) decides who sees which rows.
// Never put the secret / service_role key here.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. See app/.env.local.");
  }
  client = createClient(supabaseOrigin(url), key.trim());
  return client;
}

/**
 * Keeps only "https://<project>.supabase.co". Supabase builds its own paths (/auth/v1, /rest/v1)
 * on top of this, so anything extra (like the "/rest/v1" from the API settings page, a trailing
 * slash, or a stray space) breaks sign-in with errors such as PGRST125 "Invalid path".
 */
export function supabaseOrigin(raw: string): string {
  const url = raw.trim();
  let origin: string;
  try {
    origin = new URL(url).origin;
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not a valid web address. See app/.env.local.");
  }
  if (origin !== url) {
    console.warn(`NEXT_PUBLIC_SUPABASE_URL has extra text after the project address; using ${origin}. Fix it in app/.env.local (and on Vercel).`);
  }
  return origin;
}
