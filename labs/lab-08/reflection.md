# Lab 8 reflection

## What was your baseline score, and what was it after your prompt change? Would you have known the change helped (or hurt) without the eval?

<!--
NOTES (ideas only; write your answer in your own words, then delete this comment):
- Your scores are in specs/ai-eval-results.md: each run has a score, the prompt commit, and a table.
- Your prompt change was rule 7 in app/prompts/meal-estimate.ts: use a chain's published nutrition
  for branded meals (Chipotle, McDonald's). Which rows was it aimed at (5 and 11)?
- Be honest about what the runs show. Runs before the schema fix (commit 36988db) could not reach
  Gemini, and the run on 2026-12-10 hit the free-tier quota (error 429) after one call, so only
  row 12 got a real answer. Which of your runs had real answers? If the quota blocked a full
  before-and-after comparison, say that, and what you would expect to see.
- Without the eval: how would you have judged the change? Trying one or two meals in the app by
  hand? Why might that mislead you (the model is probabilistic, and one good answer is not proof)?
- Did the eval catch problems that were not about the prompt at all (the schema error, the quota)?
-->


## What did the prompt injection do? What protects your system: the prompt, or the code around it?

<!--
NOTES (ideas only; write your answer in your own words, then delete this comment):
- What was your injection row, and what came back? Did the model follow the hidden instruction?
- The prompt's protection: the user's text is wrapped in <meal_description> tags and the prompt
  says to treat it as data. Is a sentence in a prompt a guarantee?
- The code's protection (things an injection cannot talk its way past):
  - Zod checks every reply's shape and ranges before the app uses it.
  - The calorie check recalculates calories from protein x4 + carbs x4 + fat x9 when they don't
    match, and flags the item (src/lib/mealText.ts, checkCalories).
  - Nothing is saved until the user presses Confirm meal.
  - The route only ever calls this one prompt, and the key stays on the server.
- Who could an injection hurt here? The person typing is the one whose log changes. How would the
  risk be different if one user's text could change another user's data or trigger an action?
-->


## When the model is wrong, what does your user see, and how do they recover?

<!--
NOTES (ideas only; write your answer in your own words, then delete this comment):
- Wrong numbers: the "Is this right?" list where every number can be edited, rows removed or added,
  before Confirm meal. Can they edit the meal later too (your spec says yes)?
- Vague meals: the "We guessed some ingredients" pop-up and the yellow highlighted rows.
- Numbers that don't add up: the note "The numbers didn't add up, so we recalculated calories...".
- Not food: the friendly message with Try again and Exit.
- Call fails (no key, quota, Gemini down, bad reply): "Sorry, the search failed" with Try again,
  Enter by hand, and Exit. Your quota error is a real example of this happening.
- What could still go wrong that the user might NOT notice (numbers that look reasonable but are
  off by 20 to 30 percent)? What would help with that?
-->

