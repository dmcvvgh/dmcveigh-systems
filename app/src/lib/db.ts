// Reads and writes the user's rows in Supabase. Row level security (architecture/policies.sql)
// makes sure each signed-in user only ever sees their own rows; we still send user_id on inserts
// because the policy requires it.
import { entryToRow, mealToRow, rowToEntry, rowsToProfile, rowToMeal, rowToWorkout, trainingDayRows, workoutToRow, type GoalRow, type MealRow, type ProgressRow, type ProfileRow, type TrainingDayRow, type WorkoutRow } from "./dbMap";
import type { Meal } from "./meals";
import type { Profile } from "./profile";
import type { ProgressEntry } from "./progress";
import { supabase } from "./supabase";
import type { Workout } from "./workouts";

async function userId(): Promise<string> {
  const { data, error } = await supabase().auth.getUser();
  if (error || !data.user) throw new Error("Not signed in");
  return data.user.id;
}

export async function loadProfile(): Promise<Profile | null> {
  const db = supabase();
  const [p, g, d] = await Promise.all([
    db.from("profile").select("sex, birth_date, height_in, weight_lb, training_intensity").maybeSingle(),
    db.from("goal").select("direction, target_amount_lb, target_date").eq("status", "active").maybeSingle(),
    db.from("training_day").select("weekday, kind"),
  ]);
  if (p.error) throw p.error;
  if (g.error) throw g.error;
  if (d.error) throw d.error;
  if (!p.data || !g.data) return null;
  return rowsToProfile(p.data as ProfileRow, g.data as GoalRow, (d.data ?? []) as TrainingDayRow[], new Date());
}

/** Saves the profile, the active goal (updated in place), and all seven training days. */
export async function saveProfileDb(profile: Profile): Promise<void> {
  const db = supabase();
  const uid = await userId();
  const b = profile.biometrics;
  if (!profile.birthDate) throw new Error("Birth date is required");

  const p = await db.from("profile").upsert(
    { user_id: uid, sex: b.sex, birth_date: profile.birthDate, height_in: b.heightIn, weight_lb: b.weightLb, training_intensity: b.intensity },
    { onConflict: "user_id" },
  );
  if (p.error) throw p.error;

  const goal = { direction: profile.goal.direction, target_amount_lb: profile.goal.amountLb, target_date: profile.goal.targetDate };
  const existing = await db.from("goal").select("id").eq("status", "active").maybeSingle();
  if (existing.error) throw existing.error;
  const g = existing.data
    ? await db.from("goal").update(goal).eq("id", existing.data.id)
    : await db.from("goal").insert({ user_id: uid, status: "active", ...goal });
  if (g.error) throw g.error;

  const days = await db.from("training_day").upsert(
    trainingDayRows(profile.heavyDays).map((r) => ({ user_id: uid, ...r })),
    { onConflict: "user_id,weekday" },
  );
  if (days.error) throw days.error;
}

export async function loadMeals(): Promise<Meal[]> {
  const { data, error } = await supabase().from("meal").select("*").order("eaten_at", { ascending: false });
  if (error) throw error;
  return (data as MealRow[]).map(rowToMeal);
}

export async function addMealDb(meal: Omit<Meal, "id">): Promise<void> {
  const { error } = await supabase().from("meal").insert({ user_id: await userId(), ...mealToRow(meal) });
  if (error) throw error;
}

export async function updateMealDb(id: string, meal: Omit<Meal, "id" | "source">): Promise<void> {
  const { name, calories, protein_g, fats_g, carbs_g, eaten_at } = mealToRow({ ...meal, source: "hand" });
  // "source" is left out on purpose, so a photo meal stays a photo meal.
  const { error } = await supabase().from("meal").update({ name, calories, protein_g, fats_g, carbs_g, eaten_at }).eq("id", id);
  if (error) throw error;
}

export async function deleteMealDb(id: string): Promise<void> {
  const { error } = await supabase().from("meal").delete().eq("id", id);
  if (error) throw error;
}

export async function loadWorkouts(): Promise<Workout[]> {
  const { data, error } = await supabase().from("workout").select("*").order("performed_on", { ascending: false });
  if (error) throw error;
  return (data as WorkoutRow[]).map(rowToWorkout);
}

export async function addWorkoutDb(workout: Omit<Workout, "id">): Promise<void> {
  const { error } = await supabase().from("workout").insert({ user_id: await userId(), ...workoutToRow(workout) });
  if (error) throw error;
}

export async function updateWorkoutDb(id: string, workout: Omit<Workout, "id">): Promise<void> {
  const { error } = await supabase().from("workout").update(workoutToRow(workout)).eq("id", id);
  if (error) throw error;
}

export async function deleteWorkoutDb(id: string): Promise<void> {
  const { error } = await supabase().from("workout").delete().eq("id", id);
  if (error) throw error;
}

export async function loadProgress(): Promise<ProgressEntry[]> {
  const { data, error } = await supabase().from("progress_entry").select("*").order("recorded_on", { ascending: false });
  if (error) throw error;
  return (data as ProgressRow[]).map(rowToEntry);
}

export async function addProgressDb(entry: Omit<ProgressEntry, "id">): Promise<void> {
  const { error } = await supabase().from("progress_entry").insert({ user_id: await userId(), ...entryToRow(entry) });
  if (error) throw error;
}

/**
 * Fills a brand-new account with made-up practice data (see demoData.ts). Refuses if the account
 * already has a profile or any logs, so it can never mix with or overwrite real entries.
 */
export async function loadDemoDataDb(data: import("./demoData").DemoData): Promise<void> {
  const db = supabase();
  const uid = await userId();
  const existing = await Promise.all([
    db.from("profile").select("id", { count: "exact", head: true }),
    db.from("meal").select("id", { count: "exact", head: true }),
    db.from("workout").select("id", { count: "exact", head: true }),
    db.from("progress_entry").select("id", { count: "exact", head: true }),
  ]);
  for (const r of existing) if (r.error) throw r.error;
  if (existing.some((r) => (r.count ?? 0) > 0)) {
    throw new Error("Demo data can only be loaded into an empty account. Use 'Clear all data' first, then try again.");
  }
  await saveProfileDb(data.profile);
  const m = await db.from("meal").insert(data.meals.map((x) => ({ user_id: uid, ...mealToRow(x) })));
  if (m.error) throw m.error;
  const w = await db.from("workout").insert(data.workouts.map((x) => ({ user_id: uid, ...workoutToRow(x) })));
  if (w.error) throw w.error;
  const p = await db.from("progress_entry").insert(data.progress.map((x) => ({ user_id: uid, ...entryToRow(x) })));
  if (p.error) throw p.error;
}

/** Deletes everything this user has logged: meals, workouts, progress, goals, training days, profile. Keeps the account. */
export async function clearAllDataDb(): Promise<void> {
  const db = supabase();
  await userId(); // makes sure someone is signed in; row level security limits every delete to their own rows
  for (const table of ["meal", "workout", "progress_entry", "progress_photo", "goal", "training_day", "profile"]) {
    // A filter is required by the API; created_at is never null, so this matches all of the user's rows.
    const { error } = await db.from(table).delete().not("created_at", "is", null);
    if (error) throw error;
  }
}
