"use client";
// Today (home) screen, after Mockup C: where you are today and this week. S1-AC5, S3-AC6, S3-AC8.
import Link from "next/link";
import { useState } from "react";
import Bar from "@/components/Bar";
import { Wordmark } from "@/components/Logo";
import CountUp from "@/components/CountUp";
import { useTheme } from "@/components/ThemeProvider";
import Ring from "@/components/Ring";
import WeekChart from "@/components/WeekChart";
import { dayKey, mealsOn } from "@/lib/meals";
import { dayCalories, mealsForDay } from "@/lib/mealPlan";
import { greeting, RING_STROKE } from "@/lib/prefs";
import { logStreak } from "@/lib/streak";
import { addMeal } from "@/lib/useMeals";
import { useMealPlan } from "@/lib/useMealPlan";
import { summarizeWeek } from "@/lib/week";
import { useMeals } from "@/lib/useMeals";
import { useProfile } from "@/lib/useProfile";
import { useWorkouts } from "@/lib/useWorkouts";
import { burnedByDate } from "@/lib/workouts";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function fmt(n: number) {
  return Math.round(n).toLocaleString("en-US");
}

export default function Today() {
  const { loaded, error, message, profile } = useProfile();
  const { meals } = useMeals();
  const { workouts } = useWorkouts();
  const { prefs } = useTheme();
  const { plan } = useMealPlan();
  const [logged, setLogged] = useState<string[]>([]); // planned meals just added to today
  if (!loaded) return <p className="p-4 text-sm text-muted">Loading...</p>;

  if (error) return <p role="alert" className="alert m-4">Could not load your data. Check your connection and refresh.{message && <span className="mt-1 block text-xs font-normal">Details: {message}</span>}</p>;

  if (!profile) {
    return (
      <main className="page">
        <h1><Wordmark animated className="h-12 w-auto" /></h1>
        <p className="wm-tag mt-1 text-sm font-semibold uppercase tracking-[0.35em] text-accent-fg">Motion</p>
        <p className="mt-2 text-base text-muted">Set your goal to get a weekly calorie budget.</p>
        <Link href="/setup" className="btn-primary mt-6 w-full">Set up my plan</Link>
      </main>
    );
  }

  const today = new Date();
  const week = summarizeWeek(profile, meals, burnedByDate(workouts), today);
  const todaysWorkouts = workouts.filter((w) => w.date === dayKey(today));
  const todays = mealsOn(meals, today);
  const goal = profile.goal;
  const over = week.leftWeek < 0;
  const isHeavy = profile.heavyDays.includes(week.todayIndex);

  const leftToday = week.todayBudget - week.eatenToday;
  const overToday = leftToday < 0;
  const streak = logStreak(meals, today);
  const isCheat = plan.cheatDays.includes(week.todayIndex);
  const plannedToday = mealsForDay(plan, week.todayIndex);

  // What the big ring shows is a setting (Customize > Today ring).
  const ring =
    prefs.ringMetric === "left"
      ? { value: Math.max(leftToday, 0), goal: week.todayBudget, over: overToday, big: Math.abs(leftToday), caption: overToday ? "over today" : "left today" }
      : prefs.ringMetric === "week"
        ? { value: Math.max(week.eatenWeek, 0), goal: week.weeklyBudget, over: over, big: Math.abs(week.leftWeek), caption: over ? "over this week" : "left this week" }
        : { value: week.eatenToday, goal: week.todayBudget, over: overToday, big: week.eatenToday, caption: "eaten today" };

  return (
    <main className="page space-y-4">
      <div className="rise flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-muted">{greeting(today.getHours(), prefs.name)}</p>
          <h1 className="h1">{DAY_NAMES[week.todayIndex]}</h1>
          <p className="mt-1 text-sm text-muted">
            Your {goal.direction}: {goal.amountLb} lb by {goal.targetDate}
          </p>
        </div>
        {streak > 0 && (
          <span className="pop shrink-0 rounded-full bg-accent-soft px-3 py-2 text-center text-sm font-extrabold text-accent-fg" aria-label={`${streak} day logging streak`}>
            {streak}<small className="block text-[10px] font-bold uppercase tracking-wide">day streak</small>
          </span>
        )}
      </div>

      {isCheat && (
        <p className="pop rounded-2xl bg-burn px-4 py-3 text-sm font-bold text-bg">Cheat day. Log what you eat and enjoy it.</p>
      )}

      <section className="card rise text-center" style={{ "--i": 1 } as React.CSSProperties} aria-label="Today">
        <Ring key={prefs.ringMetric} value={ring.value} goal={ring.goal} over={ring.over} size={210} stroke={RING_STROKE[prefs.ringSize]}
          label={`${fmt(ring.big)} ${ring.caption}, ${fmt(week.eatenToday)} of about ${fmt(week.todayBudget)} calories eaten today`}>
          <div>
            <b className="block text-6xl font-extrabold leading-none tabular-nums tracking-tight"><CountUp value={ring.big} /></b>
            <span className="mt-1 block text-sm font-medium text-muted">{ring.caption}</span>
          </div>
        </Ring>
        <p className="mt-3 text-sm text-muted">
          about <b className="text-ink">{fmt(week.todayBudget)}</b> calories
          {week.splitEvenly ? " (split evenly)" : isHeavy ? " (heavy lifting day)" : " (rest day)"}
          {" · "}
          <b className={overToday ? "text-danger" : "text-accent-fg"}>{fmt(Math.abs(leftToday))} {overToday ? "over" : "left"}</b>
        </p>
      </section>

      <div className="rise grid grid-cols-2 gap-3" style={{ "--i": 2 } as React.CSSProperties}>
        <div className="card">
          <b className="block text-4xl font-extrabold tabular-nums tracking-tight text-burn"><CountUp value={week.burnedToday} /></b>
          <span className="text-sm font-medium text-muted">burned today</span>
        </div>
        <div className="card">
          <b className={`block text-4xl font-extrabold tabular-nums tracking-tight ${over ? "text-danger" : "text-accent-fg"}`}><CountUp value={Math.abs(week.leftWeek)} /></b>
          <span className="text-sm font-medium text-muted">{over ? "over this week" : "left this week"}</span>
        </div>
      </div>

      <section className="card rise space-y-4" style={{ "--i": 3 } as React.CSSProperties} aria-label="This week">
        <Bar label="Week budget" value={week.eatenWeek} goal={week.weeklyBudget} color={over ? "var(--danger)" : "var(--accent)"} unit=" kcal" />
        <WeekChart eaten={week.eatenByDay} burned={week.burnedByDay} todayIndex={week.todayIndex} />
      </section>

      <div className="rise grid grid-cols-3 gap-2" style={{ "--i": 4 } as React.CSSProperties} aria-label="Add a meal">
        <Link href="/add-photo" className="btn-primary col-span-3 min-h-14 text-lg">+ Photo</Link>
        <Link href="/add-meal" className="btn-secondary col-span-1">By hand</Link>
        <Link href="/describe-meal" className="btn-secondary col-span-1">Describe</Link>
        <Link href="/log-workout" className="btn-secondary col-span-1 text-burn">Workout</Link>
      </div>

      {plannedToday.length > 0 && (
        <section className="rise" style={{ "--i": 5 } as React.CSSProperties} aria-label="Planned meals">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-xl font-extrabold">Planned today</h2>
            <Link href="/meals" className="text-sm font-bold text-accent-fg">{fmt(dayCalories(plan, week.todayIndex))} kcal · edit</Link>
          </div>
          <ul className="space-y-2">
            {plannedToday.map(({ slot, recipe }) => {
              const done = logged.includes(recipe.id + slot);
              return (
                <li key={slot} className="card flex items-center justify-between gap-3 !p-3 !px-4">
                  <div className="min-w-0">
                    <small className="block text-xs font-bold uppercase tracking-wide text-muted">{slot}</small>
                    <b className="block truncate">{recipe.name}</b>
                    <small className="text-muted">{recipe.calories} kcal</small>
                  </div>
                  <button type="button" disabled={done} className="btn-secondary min-h-10 shrink-0 px-4 text-sm"
                    onClick={async () => {
                      const ok = await addMeal({ name: recipe.name, calories: recipe.calories, protein: recipe.protein, fats: recipe.fats, carbs: recipe.carbs, eatenAt: new Date().toISOString(), source: "hand" });
                      if (ok) setLogged((l) => [...l, recipe.id + slot]);
                    }}>
                    {done ? "Logged" : "Log it"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="rise" style={{ "--i": 6 } as React.CSSProperties}>
        <h2 className="mb-2 text-xl font-extrabold">Today</h2>
        {todays.length === 0 ? (
          <div className="card text-sm text-muted">
            <p className="font-bold text-ink">No meals logged yet today.</p>
            <p className="mt-1">Upload a photo of your first meal, or add it by hand.</p>
          </div>
        ) : (
          <ol className="space-y-2">
            {todays.map((m) => (
              <li key={m.id} className="card flex items-center justify-between gap-3 !p-3 !px-4">
                <div className="min-w-0">
                  <b className="block truncate">{m.name}</b>
                  <small className="text-muted">
                    {new Date(m.eatenAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}{m.source === "hand" ? " · by hand" : ""}
                  </small>
                </div>
                <span className="text-right"><b className="text-2xl font-extrabold tabular-nums">{fmt(m.calories)}</b> <small className="text-muted">kcal</small></span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {todaysWorkouts.length > 0 && (
        <section>
          <h2 className="mb-2 text-xl font-extrabold">Workouts today</h2>
          <ul className="space-y-2">
            {todaysWorkouts.map((w) => (
              <li key={w.id} className="card flex items-center justify-between gap-3 !p-3 !px-4">
                <div className="min-w-0">
                  <b className="block truncate">{w.exercise}</b>
                  {w.weightLb > 0 && <small className="text-muted">{fmt(w.weightLb)} lb</small>}
                </div>
                <span className="text-right"><b className="text-2xl font-extrabold tabular-nums text-burn">{fmt(w.caloriesBurned)}</b> <small className="text-muted">kcal burned</small></span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
