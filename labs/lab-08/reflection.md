# Lab 8 reflection

## What was your baseline score, and what was it after your prompt change? Would you have known the change helped (or hurt) without the eval?

The runs showed things like a row passing (i.e. 12). Unfortunately for the Gemini API key, however, limits stopped me from running more tests.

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

The prompt interjection causes the API to change what it is working on and I trusted the Zod to stop it more than the confirm button because users could forget to press it. If someone inputed a variable like 0 calories, it would hurt my usage limits.

## When the model is wrong, what does your user see, and how do they recover?

The model can be wrong if it chooses the wrong numbers based on a vague meal or the user pressing the wrong food. The user can fix this by manually editing their macro information and they can recover by saving this as actual macro data or going back to change past meals.

