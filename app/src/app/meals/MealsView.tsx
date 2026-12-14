"use client";
// Meal inspo and meal prep planning: browse recipes, put them on days of the week, and mark cheat days.
// The plan is saved on this device (not in the database yet). Cheat days are a label for you; they do
// not change your calorie budget.
import { useState, useSyncExternalStore } from "react";
import { assign, clearSlot, DAY_LETTERS, DAY_LONG, DAY_SHORT, dayCalories, mealsForDay, toggleCheat } from "@/lib/mealPlan";
import { RECIPES, SLOTS, type Recipe, type Slot } from "@/lib/recipes";
import MealLog from "./MealLog";
import { updatePlan, useMealPlan } from "@/lib/useMealPlan";

const todayIndex = () => new Date().getDay();

export default function MealsView() {
  const { loaded, plan } = useMealPlan();
  const today = useSyncExternalStore(() => () => {}, todayIndex, () => 0);
  const [tab, setTab] = useState<"plan" | "log" | "recipes">("plan");
  const [picked, setPicked] = useState<number | null>(null); // null = today
  const [choosing, setChoosing] = useState<Slot | null>(null);
  const [prepOnly, setPrepOnly] = useState(false);
  const day = picked ?? today;
  const isCheat = plan.cheatDays.includes(day);
  const planned = mealsForDay(plan, day);

  if (!loaded) return <p className="p-4 text-sm text-muted">Loading...</p>;

  return (
    <main className="page space-y-4">
      <h1 className="h1 rise">Meals</h1>

      <div role="tablist" aria-label="Meals" className="grid grid-cols-3 gap-1 rounded-full bg-card p-1">
        {([["plan", "Plan"], ["log", "Log"], ["recipes", "Recipes"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`min-h-11 rounded-full text-sm font-bold ${tab === id ? "bg-accent text-accent-ink" : "text-muted"}`}>{label}</button>
        ))}
      </div>

      {tab === "plan" && (
        <>
          <section aria-label="Pick a day" className="rise">
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_LETTERS.map((l, i) => (
                <button key={i} type="button" aria-label={DAY_LONG[i]} aria-pressed={day === i} onClick={() => setPicked(i)}
                  className={`press relative grid min-h-14 place-items-center rounded-2xl text-base font-extrabold ${day === i ? "bg-accent text-accent-ink" : "bg-card"} ${i === today && day !== i ? "ring-2 ring-accent" : ""}`}>
                  {l}
                  {plan.cheatDays.includes(i) && <span aria-hidden className="absolute -top-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-burn text-[10px] font-extrabold text-bg">C</span>}
                </button>
              ))}
            </div>
          </section>

          <section className="card space-y-3 rise" style={{ "--i": 1 } as React.CSSProperties} aria-label={`${DAY_LONG[day]} plan`}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold">{DAY_LONG[day]}{day === today ? " (today)" : ""}</h2>
              <button type="button" role="switch" aria-checked={isCheat} onClick={() => updatePlan((p) => toggleCheat(p, day))}
                className={`btn min-h-10 px-4 text-sm ${isCheat ? "bg-burn text-bg" : "bg-card2 text-ink"}`}>
                {isCheat ? "Cheat day on" : "Cheat day"}
              </button>
            </div>
            {isCheat && <p className="pop rounded-2xl bg-accent-soft p-3 text-sm font-medium">It&apos;s a cheat day. Enjoy it, plan as much or as little as you like.</p>}
            <ul className="space-y-2">
              {SLOTS.map((s) => {
                const m = planned.find((x) => x.slot === s.id);
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 rounded-2xl bg-card2 p-3">
                    <div className="min-w-0">
                      <small className="block text-xs font-bold uppercase tracking-wide text-muted">{s.label}</small>
                      {m ? <b className="block truncate">{m.recipe.name}</b> : <span className="text-sm text-muted">Nothing planned</span>}
                    </div>
                    {m ? (
                      <span className="flex shrink-0 items-center gap-2">
                        <b className="tabular-nums">{m.recipe.calories}<small className="font-normal text-muted"> kcal</small></b>
                        <button type="button" aria-label={`Remove ${m.recipe.name}`} className="grid h-9 w-9 place-items-center rounded-full bg-card text-danger" onClick={() => updatePlan((p) => clearSlot(p, day, s.id))}>&times;</button>
                      </span>
                    ) : (
                      <button type="button" className="btn-primary min-h-10 px-4 text-sm" onClick={() => setChoosing(s.id)}>+ Add</button>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="text-sm text-muted">Planned today: <b className="text-ink">{dayCalories(plan, day).toLocaleString("en-US")}</b> kcal</p>
          </section>

          <section className="space-y-2 rise" style={{ "--i": 2 } as React.CSSProperties} aria-label="This week at a glance">
            <h2 className="text-xl font-extrabold">This week at a glance</h2>
            <ul className="space-y-2">
              {DAY_SHORT.map((d, i) => {
                const meals = mealsForDay(plan, i);
                return (
                  <li key={d}>
                    <button type="button" onClick={() => setPicked(i)} className="press card flex w-full items-center gap-3 !p-3 text-left">
                      <b className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${plan.cheatDays.includes(i) ? "bg-burn text-bg" : "bg-card2"}`}>{d}</b>
                      <span className="min-w-0 flex-1 text-sm">
                        {plan.cheatDays.includes(i) && <b className="block text-burn">Cheat day</b>}
                        {meals.length === 0 ? <span className="text-muted">Nothing planned</span> : <span className="block truncate">{meals.map((m) => m.recipe.name).join(" · ")}</span>}
                      </span>
                      {meals.length > 0 && <small className="shrink-0 text-muted">{dayCalories(plan, i)} kcal</small>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}

      {tab === "log" && <MealLog />}

      {tab === "recipes" && (
        <section className="space-y-3" aria-label="Recipes">
          <button type="button" role="switch" aria-checked={prepOnly} onClick={() => setPrepOnly(!prepOnly)}
            className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-card px-4 font-bold">
            Meal prep friendly only
            <span className={`h-7 w-12 rounded-full p-1 ${prepOnly ? "bg-accent" : "bg-line"}`}>
              <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${prepOnly ? "translate-x-5" : ""}`} />
            </span>
          </button>
          {SLOTS.map((s) => {
            const list = RECIPES.filter((r) => r.slot === s.id && (!prepOnly || r.prep));
            return list.length === 0 ? null : (
              <div key={s.id} className="space-y-2">
                <h2 className="pt-2 text-xl font-extrabold">{s.label}</h2>
                {list.map((r, i) => <RecipeCard key={r.id} recipe={r} index={i} plan={plan} today={today} />)}
              </div>
            );
          })}
        </section>
      )}

      {choosing && (
        <div className="fixed inset-0 z-30 flex items-end bg-black/60" onClick={() => setChoosing(null)}>
          <div role="dialog" aria-modal="true" aria-label="Choose a recipe" onClick={(e) => e.stopPropagation()}
            className="rise mx-auto max-h-[80vh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-3xl bg-card p-5 pb-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">{SLOTS.find((s) => s.id === choosing)?.label} for {DAY_LONG[day]}</h2>
              <button type="button" className="btn-secondary min-h-11" onClick={() => setChoosing(null)}>Close</button>
            </div>
            <ul className="space-y-2">
              {RECIPES.filter((r) => r.slot === choosing).map((r) => (
                <li key={r.id}>
                  <button type="button" className="press flex w-full items-center justify-between gap-3 rounded-2xl bg-card2 p-3 text-left"
                    onClick={() => { updatePlan((p) => assign(p, day, r.slot, r.id)); setChoosing(null); }}>
                    <span className="min-w-0"><b className="block">{r.name}</b><small className="text-muted">{r.protein} g protein · {r.minutes} min{r.prep ? " · prep-friendly" : ""}</small></span>
                    <b className="shrink-0 tabular-nums">{r.calories}<small className="font-normal text-muted"> kcal</small></b>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </main>
  );
}

function RecipeCard({ recipe: r, index, plan, today }: { recipe: Recipe; index: number; plan: ReturnType<typeof useMealPlan>["plan"]; today: number }) {
  const [adding, setAdding] = useState(false);
  const days = DAY_LETTERS.map((l, i) => ({ l, i })).filter(({ i }) => plan.slots[`${i}-${r.slot}`] === r.id);
  return (
    <article className="card rise space-y-2" style={{ "--i": index } as React.CSSProperties}>
      <div className="flex items-start justify-between gap-3">
        <b className="text-lg font-extrabold leading-tight">{r.name}</b>
        <b className="shrink-0 text-2xl font-extrabold tabular-nums">{r.calories}<small className="text-sm font-normal text-muted"> kcal</small></b>
      </div>
      <p className="text-sm text-muted">{r.protein} g protein · {r.carbs} g carbs · {r.fats} g fat · {r.minutes} min{r.prep ? " · good for meal prep" : ""}</p>
      {days.length > 0 && <p className="text-sm font-semibold text-accent-fg">Planned: {days.map((d) => DAY_SHORT[d.i]).join(", ")}</p>}
      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-accent-fg">Ingredients and steps</summary>
        <ul className="list-disc pl-5 text-muted">{r.ingredients.map((x) => <li key={x}>{x}</li>)}</ul>
        <ol className="mt-2 list-decimal pl-5">{r.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      </details>
      {adding ? (
        <div>
          <p className="label mb-2">Add to which day?</p>
          <div className="grid grid-cols-7 gap-1.5">
            {DAY_LETTERS.map((l, i) => (
              <button key={i} type="button" aria-label={DAY_LONG[i]} onClick={() => { updatePlan((p) => assign(p, i, r.slot, r.id)); setAdding(false); }}
                className={`press min-h-11 rounded-xl font-extrabold ${i === today ? "bg-accent text-accent-ink" : "bg-card2"}`}>{l}</button>
            ))}
          </div>
        </div>
      ) : (
        <button type="button" className="btn-primary min-h-11 w-full" onClick={() => setAdding(true)}>Add to my plan</button>
      )}
    </article>
  );
}
