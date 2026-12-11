"use client";
// Reads and saves the meal plan in the browser (v1 storage, like progress photos). It is not in the
// database yet, so it stays on this device.
import { useMemo, useSyncExternalStore } from "react";
import { EMPTY_PLAN, parsePlan, type MealPlan } from "./mealPlan";

export const PLAN_KEY = "fct.v1.meal-plan";
const CHANGED = "fct:meal-plan-changed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

const readRaw = (): string | null => {
  try { return window.localStorage.getItem(PLAN_KEY); } catch { return null; }
};

export function savePlan(plan: MealPlan): boolean {
  try {
    window.localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    window.dispatchEvent(new Event(CHANGED));
    return true;
  } catch {
    return false;
  }
}

export function useMealPlan(): { loaded: boolean; plan: MealPlan } {
  const raw = useSyncExternalStore(subscribe, readRaw, () => undefined);
  const plan = useMemo(() => (raw === undefined ? EMPTY_PLAN : parsePlan(raw)), [raw]);
  return { loaded: raw !== undefined, plan };
}

/** Applies a change to the latest saved plan. */
export function updatePlan(change: (plan: MealPlan) => MealPlan): boolean {
  return savePlan(change(parsePlan(readRaw())));
}
