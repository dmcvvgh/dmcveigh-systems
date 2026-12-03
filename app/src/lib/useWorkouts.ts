"use client";
// Reads and saves workouts (the workout table) in Supabase.
import { addWorkoutDb, loadWorkouts } from "./db";
import { saveThenRefresh, useRemote } from "./useRemote";
import type { Workout } from "./workouts";

const CHANGED = "fct:workouts-changed";
const EMPTY: Workout[] = [];

/** Adds one workout. Returns false if it could not be saved. */
export function addWorkout(workout: Omit<Workout, "id">): Promise<boolean> {
  return saveThenRefresh(() => addWorkoutDb(workout), CHANGED);
}

export function useWorkouts(): { loaded: boolean; error: boolean; workouts: Workout[] } {
  const { loaded, error, data } = useRemote(loadWorkouts, CHANGED, EMPTY);
  return { loaded, error, workouts: data };
}
