// Everything the app keeps in this browser (not in the database): the saved look, the meal plan,
// progress photos, and any cached profile. All of it starts with "fct", so one rule finds it.

/** True for a localStorage key that belongs to this app. */
export function isAppKey(key: string): boolean {
  return key === "fct" || key.startsWith("fct-") || key.startsWith("fct.") || key.startsWith("fct:");
}

/** Removes every key of this app from a storage object. Returns how many were removed. */
export function clearAppStorage(storage: Pick<Storage, "length" | "key" | "removeItem">): number {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && isAppKey(k)) keys.push(k);
  }
  keys.forEach((k) => storage.removeItem(k));
  return keys.length;
}

/** Removes this app's saved data but keeps the look settings (colours, mode, name, avatar). */
export function clearLoggedStorage(storage: Pick<Storage, "length" | "key" | "removeItem">): number {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && isAppKey(k) && k !== "fct-theme") keys.push(k);
  }
  keys.forEach((k) => storage.removeItem(k));
  return keys.length;
}
