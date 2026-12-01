# Code Base Analysis: `app/`

A plain-language tour of my app (a calorie and workout tracker built with Next.js). Numbers come from counting lines in the files as they are today.

## The big picture

My app has **no database and no API of its own yet**. Next.js builds the pages, Vercel hosts them, and the browser runs the app. Everything I save (profile, meals, workouts, progress photos) goes into the browser's `localStorage` (a small storage area inside each browser). That changes in Lab 6, when Supabase is added.

Some terms:
- **Browser (client) code:** runs on the user's device after the page loads. Marked with `"use client"` at the top.
- **Server code:** runs on a computer the host controls. Here that is Vercel, which prepares the first HTML version of each page.
- **Configuration:** files that tell the tools how to build, check, and test the app. They don't run for users.

## 1. Directories and what they are for

| Directory | Purpose |
|---|---|
| `app/` | The whole project (a Next.js app). Holds config files at its top level. |
| `app/src/` | All the code I wrote. |
| `app/src/app/` | The **pages**. In Next.js each folder is a web address: `/add-meal`, `/add-photo`, `/log-workout`, `/progress-photos`, `/setup`. The top-level `page.tsx` is the Today screen at `/`. |
| `app/src/app/add-meal/`, `add-photo/`, `log-workout/`, `progress-photos/`, `setup/` | One folder per screen. Each has a small `page.tsx` plus the form or list component that does the work. |
| `app/src/components/` | Reusable pieces of screen. Right now just `WeekChart.tsx`, the weekly chart drawn with plain SVG. |
| `app/src/lib/` | The "brain": rules and calculations (calorie budget, week totals, meal rules), the browser-storage helpers, and the unit tests. |
| `app/public/` | Static files served as-is (default Next.js and Vercel logo images). |
| `app/node_modules/` | Downloaded libraries. Not my code, not committed, and not counted below. |

## 2. Which files run where

### Run in the browser (they begin with `"use client"`)
- Screens with forms or interaction: `src/app/page.tsx` (Today), `add-meal/AddMealForm.tsx`, `add-photo/PhotoFlow.tsx`, `log-workout/WorkoutForm.tsx`, `progress-photos/PhotosList.tsx`, `setup/SetupForm.tsx`.
- Storage hooks that read and write `localStorage`: `src/lib/useProfile.ts`, `useMeals.ts`, `useWorkouts.ts`, `useProgressPhotos.ts`.
- Browser-only helpers (they need the browser's camera, file, and canvas tools): `src/lib/image.ts` (shrinks a photo) and `src/lib/photo.ts` (checks a photo file).

### Run on the server first (Vercel renders the first HTML)
- `src/app/layout.tsx`: the frame around every page (fonts, page title).
- The five small `page.tsx` files in `add-meal/`, `add-photo/`, `log-workout/`, `progress-photos/`, and `setup/`: each just places its browser component on the page.
- `src/components/WeekChart.tsx`: draws the chart with no browser-only features, so it renders the same on both sides.

### Run in both places (pure logic, no screens or storage)
- `src/lib/budget.ts`, `meals.ts`, `profile.ts`, `progressPhotos.ts`, `week.ts`, `workouts.ts`, `estimate.ts`. These are plain functions. They run in the browser when I use the app and in Node when the tests run.
- Note: `estimate.ts` is currently a **stand-in**. It does not read the photo and always returns the same sample meal. It is meant to be replaced by a real AI call (Gemini) in a later task. When that happens, the call must run on the server so the API key stays secret.

### Configuration (do not run for users)
`package.json` (dependencies and the `dev`, `build`, `test` commands), `tsconfig.json` (TypeScript settings), `next.config.ts` (Next.js and Tailwind settings), `eslint.config.mjs` (code style checks), `vitest.config.mts` (test runner), `.gitignore`, `AGENTS.md`, `README.md`, and `src/app/globals.css` (page styling).

### Tests (run by `npm test`, never shipped to users)
`src/lib/*.test.ts`: `budget`, `meals`, `photo`, `profile`, `week`, and `workouts`.

## 3. Lines of code (excluding `node_modules` and `package-lock.json`)

| Part | Lines |
|---|---|
| App code in `src/` (pages, components, lib), without tests | about 1,599 |
| Tests (`src/lib/*.test.ts`) | 388 |
| **Everything in `src/` (code, tests, CSS)** | **1,987** |
| Configuration files | 104 |
| **Total code and config** | **about 2,090** |

Counted with `wc -l`, which counts every line including blanks and comments, so it overstates the real "working" code a bit.

## What to remember
- This is a **front-end-only app** today: Next.js delivers the pages, and the browser does the rest.
- There are **no server routes** (no `/api` folder) and no database, so nothing a user saves ever leaves their device.
- The most important server-side code that does not exist yet is the photo-reading call, plus Supabase in Lab 6.
