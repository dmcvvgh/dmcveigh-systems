"use client";
// Reads and saves workouts (the workout table) in Supabase.
import { addWorkoutDb, deleteWorkoutDb, loadWorkouts, updateWorkoutDb } from "./db";
import { saveThenRefresh, useRemote } from "./useRemote";
import type { Workout } from "./workouts";

const CHANGED = "fct:workouts-changed";
const EMPTY: Workout[] = [];

/** Adds one workout. Returns false if it could not be saved. */
export function addWorkout(workout: Omit<Workout, "id">): Promise<boolean> {
  return saveThenRefresh(() => addWorkoutDb(workout), CHANGED);
}

/** Saves changes to one logged workout. Returns false if it could not be saved. */
export function updateWorkout(id: string, workout: Omit<Workout, "id">): Promise<boolean> {
  return saveThenRefresh(() => updateWorkoutDb(id, workout), CHANGED);
}

/** Deletes one logged workout. Returns false if it could not be deleted. */
export function deleteWorkout(id: string): Promise<boolean> {
  return saveThenRefresh(() => deleteWorkoutDb(id), CHANGED);
}

export function useWorkouts(): { loaded: boolean; error: boolean; workouts: Workout[] } {
  const { loaded, error, data } = useRemote(loadWorkouts, CHANGED, EMPTY);
  return { loaded, error, workouts: data };
}
