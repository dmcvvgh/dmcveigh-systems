# Lab 8: Add an AI Feature and Evaluate It

**Feature:** "Describe a meal". The user types what they ate, Gemini estimates the foods, calories, and macros, and the user checks and edits them before saving.

## The app
- **Live app:** https://dmcveigh-systems-app-nine.vercel.app/ (the **Describe** button on the home screen, after the Lab 8 pull request is merged)
- **Pull request:** [dmcvvgh/dmcveigh-systems#15](https://github.com/dmcvvgh/dmcveigh-systems/pull/15)
- The API key is only in `app/.env.local` (git-ignored) and in Vercel's environment variables, never in the repo.

## Part A: Pick the feature
- [specs/ai-feature.md](../../specs/ai-feature.md): the spec paragraph and decisions (pattern: Extract)

## Part B: Build it on the server, with structured output
- [app/src/app/api/estimate-meal/route.ts](../../app/src/app/api/estimate-meal/route.ts): the server route; the browser never sees the key
- [app/prompts/meal-estimate.ts](../../app/prompts/meal-estimate.ts): the prompt, versioned in git
- [app/src/lib/mealText.ts](../../app/src/lib/mealText.ts): the Gemini call, the JSON schema, Zod validation, error handling, and the calorie check
- [app/src/app/describe-meal/DescribeFlow.tsx](../../app/src/app/describe-meal/DescribeFlow.tsx): the screen (loading state, guessed-ingredients pop-up, review, not-food and failed messages)
- [app/src/components/MealReview.tsx](../../app/src/components/MealReview.tsx): the editable "Is this right?" list
- [app/src/app/setup/SetupForm.tsx](../../app/src/app/setup/SetupForm.tsx): the privacy notice
- Tests: [app/src/lib/mealText.test.ts](../../app/src/lib/mealText.test.ts) (run `npm test` in `app/`)

## Part C: Write and run an eval
- [specs/ai-eval.csv](../../specs/ai-eval.csv): the test cases
- [specs/ai-eval-results.md](../../specs/ai-eval-results.md): each run's score, prompt commit, and results
- [app/scripts/run-eval.mts](../../app/scripts/run-eval.mts): the runner (`npm run eval` in `app/`)
- [app/src/lib/evalChecks.ts](../../app/src/lib/evalChecks.ts): the scoring rules, with [tests](../../app/src/lib/evalChecks.test.ts)

## Part D: Try to break it
- Prompt-injection and off-topic rows: in [specs/ai-eval.csv](../../specs/ai-eval.csv), results in [specs/ai-eval-results.md](../../specs/ai-eval-results.md)
- Change made: a check in code that recalculates calories from the macros when they don't match (`checkCalories` in [app/src/lib/mealText.ts](../../app/src/lib/mealText.ts))

## Part E: Cost and deploy
- [specs/ai-feature.md](../../specs/ai-feature.md#cost-estimate-part-e): cost estimate and whether it is worth it
- Spend limit: free tier, no billing enabled, so no charges are possible

## Reflection
- [labs/lab-08/reflection.md](reflection.md)
