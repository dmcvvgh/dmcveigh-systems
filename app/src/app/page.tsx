"use client";
// Today (home) screen, after Mockup C: where you are today and this week. S1-AC5, S3-AC6, S3-AC8.
import Link from "next/link";
import Bar from "@/components/Bar";
import Ring from "@/components/Ring";
import WeekChart from "@/components/WeekChart";
import { dayKey, mealsOn } from "@/lib/meals";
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
  if (!loaded) return <p className="p-4 text-sm text-muted">Loading...</p>;

  if (error) return <p role="alert" className="alert m-4">Could not load your data. Check your connection and refresh.{message && <span className="mt-1 block text-xs font-normal">Details: {message}</span>}</p>;

  if (!profile) {
    return (
      <main className="page">
        <h1 className="h1">Fitness and Calorie Tracker</h1>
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

  return (
    <main className="page space-y-4">
      <div>
        <h1 className="h1">{DAY_NAMES[week.todayIndex]}</h1>
        <p className="mt-1 text-sm text-muted">
          Your {goal.direction}: {goal.amountLb} lb by {goal.targetDate}
        </p>
      </div>

      <section className="card text-center" aria-label="Today">
        <Ring value={week.eatenToday} goal={week.todayBudget} over={overToday} size={210} stroke={18}
          label={`${fmt(week.eatenToday)} of about ${fmt(week.todayBudget)} calories eaten today`}>
          <div>
            <b className="block text-6xl font-extrabold leading-none tabular-nums tracking-tight">{fmt(week.eatenToday)}</b>
            <span className="mt-1 block text-sm font-medium text-muted">eaten today</span>
          </div>
        </Ring>
        <p className="mt-3 text-sm text-muted">
          about <b className="text-ink">{fmt(week.todayBudget)}</b> calories
          {week.splitEvenly ? " (split evenly)" : isHeavy ? " (heavy lifting day)" : " (rest day)"}
          {" · "}
          <b className={overToday ? "text-danger" : "text-accent-fg"}>{fmt(Math.abs(leftToday))} {overToday ? "over" : "left"}</b>
        </p>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <b className="block text-4xl font-extrabold tabular-nums tracking-tight text-burn">{fmt(week.burnedToday)}</b>
          <span className="text-sm font-medium text-muted">burned today</span>
        </div>
        <div className="card">
          <b className={`block text-4xl font-extrabold tabular-nums tracking-tight ${over ? "text-danger" : "text-accent-fg"}`}>{fmt(Math.abs(week.leftWeek))}</b>
          <span className="text-sm font-medium text-muted">{over ? "over this week" : "left this week"}</span>
        </div>
      </div>

      <section className="card space-y-4" aria-label="This week">
        <Bar label="Week budget" value={week.eatenWeek} goal={week.weeklyBudget} color={over ? "var(--danger)" : "var(--accent)"} unit=" kcal" />
        <WeekChart eaten={week.eatenByDay} burned={week.burnedByDay} todayIndex={week.todayIndex} />
      </section>

      <div className="grid grid-cols-3 gap-2" aria-label="Add a meal">
        <Link href="/add-photo" className="btn-primary col-span-3 min-h-14 text-lg">+ Photo</Link>
        <Link href="/add-meal" className="btn-secondary col-span-1">By hand</Link>
        <Link href="/describe-meal" className="btn-secondary col-span-1">Describe</Link>
        <Link href="/log-workout" className="btn-secondary col-span-1 text-burn">Workout</Link>
      </div>

      <section>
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
