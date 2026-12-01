# Data Flow: Fitness and Calorie Tracker (`app/`)

File paths are relative to `app/src/`. Line numbers are as of this commit. The main action traced here is **logging a meal from a photo** (user story S1).

## 1. What happens when a user first loads the app

1. The browser asks Vercel for the home page at `/`.
2. Vercel runs `app/layout.tsx` (the frame: fonts, page title) and `app/page.tsx` (the Today screen) and sends back HTML. On the server there is no `localStorage`, so the page cannot know who the user is yet.
3. The browser shows that HTML, then downloads and runs the JavaScript. `Today()` in `app/page.tsx` calls three hooks: `useProfile()`, `useMeals()`, and `useWorkouts()`.
4. Each hook reads its saved data from the browser's `localStorage` (`readRaw()` in `lib/useProfile.ts` and `lib/useMeals.ts`). The storage keys are `fct.v1.profile`, `fct.v1.meals`, `fct.v1.workouts`, and `fct.v1.progress-photos`.
5. While the read is not finished, `loaded` is `false` and the screen shows "Loading..." (`app/page.tsx`, line 21). This avoids flashing wrong data.
6. **First visit:** nothing is stored yet, so the profile is `null`. `Today()` shows "Set up my plan" with a link to `/setup`. Nothing is created in storage until the user saves a goal in `setup/SetupForm.tsx`, which calls `saveProfile()` (`lib/useProfile.ts`, line 26).
7. **Returning visit:** the profile exists. `summarizeWeek()` (`lib/week.ts`, line 33) calculates the weekly budget, calories eaten, and calories burned, and `WeekChart` draws the chart.

No request is made to any server of mine. The only network traffic is Vercel sending the page, its JavaScript, and fonts.

## 2. What happens on the main action: log a meal from a photo

1. **Click.** From Today, the user taps the add-photo button and goes to `/add-photo`, where `app/add-photo/PhotoFlow.tsx` runs in the browser.
2. **Choose a file.** `onChoose()` (`PhotoFlow.tsx`, line 52) receives the file. `checkPhotoFile()` (`lib/photo.ts`, line 9) rejects anything that isn't a JPG or PNG under 10 MB (S1-AC6) and shows an error.
3. **Preview and read.** The photo gets a temporary preview address (`URL.createObjectURL`, line 61), and the screen moves to "reading". `estimateMeal(chosen)` (`lib/estimate.ts`) is called (line 69).
4. **Estimate.** Today `estimateMeal()` is a **stand-in**: it waits 0.6 seconds and returns the same sample meal. It does not look at the picture. The photo never leaves the device. When the real AI call is added, the photo will go to a server (that is the first place a request would leave the browser).
5. **Review.** The foods come back as rows the user can edit. If the result is "not-food", or an error, the screen shows that instead (lines 74 to 76).
6. **Confirm.** The user taps confirm and `confirm()` (line 84) runs. For each row `validateMeal()` (`lib/meals.ts`, line 36) checks the numbers. Totals are added up.
7. **Save.** `addMeal()` (`lib/useMeals.ts`, line 25 to 36) does the saving. It reads the existing meal list from `localStorage`, adds the new meal with a random id (`crypto.randomUUID()`), writes the whole list back as JSON with `localStorage.setItem("fct.v1.meals", ...)`, and fires a `fct:meals-changed` event.
8. **Back to Today.** `router.push("/")` (line 103) returns to the home screen. The `fct:meals-changed` event makes `useMeals()` re-read storage, so `Today()` recalculates with `summarizeWeek()` and shows the new totals (S1-AC4, S1-AC5). If the browser refuses to store the data, `addMeal()` returns `false` and the screen shows an error (line 104).

**Round trip in one line:** click, `PhotoFlow.tsx`, `lib/` checks, `localStorage`, event, `useMeals()`, Today screen. There is no request or response to a server of mine in the whole flow.

## 3. Where data is stored today, and what would be lost

| What | Where | Key |
|---|---|---|
| Goal and plan (profile) | the browser's `localStorage`, on the user's device | `fct.v1.profile` |
| Meals | same | `fct.v1.meals` |
| Workouts | same | `fct.v1.workouts` |
| Progress photos (shrunk to small JPEGs by `lib/image.ts`) | same | `fct.v1.progress-photos` |

Nothing is stored on Vercel or in any database. The app's code is hosted on Vercel, but the user's data is only on their own device and in that one browser.

**If the user clears their browser data:** all four items are gone: the goal, every meal, workout, and progress photo. The user would see the first-visit "Set up my plan" screen again, and there is no backup to restore from. The same loss happens if they switch to a different browser or phone, or use a private window, because each browser has its own separate storage. The app can't show one person's data on two devices.

That is the main reason to add the Supabase database in Lab 6: data saved in a database survives a cleared browser and is available from any device after sign-in.
