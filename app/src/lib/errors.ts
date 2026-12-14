// Supabase reports failures as plain objects ({ message, code, ... }), not Error instances, so a
// plain `e instanceof Error` check would hide the real reason. This pulls out a readable message.
export function messageOf(e: unknown, fallback: string): string {
  const msg =
    typeof e === "string" ? e
    : e && typeof e === "object" && "message" in e && typeof (e as { message: unknown }).message === "string" ? (e as { message: string }).message
    : "";
  if (!msg) return fallback;
  if (/delete_my_account|schema cache|could not find the function/i.test(msg)) {
    return "The delete_my_account() function is missing in Supabase. Run the new block at the end of architecture/schema.sql in the SQL Editor, then try again.";
  }
  return msg;
}
