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
  client = createClient(url, key);
  return client;
}
