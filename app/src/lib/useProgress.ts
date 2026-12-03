"use client";
// Reads and saves progress numbers (the progress_entry table) in Supabase.
import { addProgressDb, loadProgress } from "./db";
import type { ProgressEntry } from "./progress";
import { saveThenRefresh, useRemote } from "./useRemote";

const CHANGED = "fct:progress-changed";
const EMPTY: ProgressEntry[] = [];

/** Adds one measurement. Returns false if it could not be saved. */
export function addProgress(entry: Omit<ProgressEntry, "id">): Promise<boolean> {
  return saveThenRefresh(() => addProgressDb(entry), CHANGED);
}

export function useProgress(): { loaded: boolean; error: boolean; entries: ProgressEntry[] } {
  const { loaded, error, data } = useRemote(loadProgress, CHANGED, EMPTY);
  return { loaded, error, entries: data };
}
