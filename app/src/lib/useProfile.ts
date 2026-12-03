"use client";
// Reads and saves the profile (profile, goal, training_day tables) in Supabase.
import { loadProfile, saveProfileDb } from "./db";
import type { Profile } from "./profile";
import { saveThenRefresh, useRemote } from "./useRemote";

const CHANGED = "fct:profile-changed";
const EMPTY = null;

export function saveProfile(profile: Profile): Promise<boolean> {
  return saveThenRefresh(() => saveProfileDb(profile), CHANGED);
}

/** `loaded` is false until the first answer from the database. */
export function useProfile(): { loaded: boolean; error: boolean; message: string; profile: Profile | null } {
  const { loaded, error, message, data } = useRemote<Profile | null>(loadProfile, CHANGED, EMPTY);
  return { loaded, error, message, profile: data };
}
