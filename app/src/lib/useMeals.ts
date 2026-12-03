"use client";
// Reads and saves meals (the meal table) in Supabase.
import { addMealDb, loadMeals } from "./db";
import type { Meal } from "./meals";
import { saveThenRefresh, useRemote } from "./useRemote";

const CHANGED = "fct:meals-changed";
const EMPTY: Meal[] = [];

/** Adds one meal. Returns false if it could not be saved. */
export function addMeal(meal: Omit<Meal, "id">): Promise<boolean> {
  return saveThenRefresh(() => addMealDb(meal), CHANGED);
}

export function useMeals(): { loaded: boolean; error: boolean; meals: Meal[] } {
  const { loaded, error, data } = useRemote(loadMeals, CHANGED, EMPTY);
  return { loaded, error, meals: data };
}
