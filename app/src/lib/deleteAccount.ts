// Deleting the account: the database function delete_my_account() (architecture/schema.sql) removes
// the user, and "on delete cascade" removes every row they own. Then we wipe what this browser
// kept (progress photos, meal plan, look settings) and sign out.
import { clearAppStorage } from "./localData";
import { supabase } from "./supabase";

export const DELETE_WORD = "DELETE";

/** Whether what the user typed is enough to confirm. */
export function canDelete(typed: string): boolean {
  return typed.trim() === DELETE_WORD;
}

export async function deleteAccount(): Promise<void> {
  const db = supabase();
  const { error } = await db.rpc("delete_my_account");
  if (error) throw error;
  try { clearAppStorage(window.localStorage); } catch { /* storage blocked: nothing to clear */ }
  await db.auth.signOut({ scope: "local" }); // the user no longer exists, so only end this device's session
}
