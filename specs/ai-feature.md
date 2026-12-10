# AI feature: describe a meal in words, get estimated macros

> Lab 8. Pattern: **Extract**. Model: Gemini (`GEMINI_MODEL` in `app/.env.local`).
> Related requirements: FR-1 (log food with macros), NFR-3 (fast logging), NFR-1 (privacy).

## Spec (one paragraph)

Spec: The spec is to make a more automatic way to track macros. What goes in is words typed by the user about what they ate. If they give something vague, a pop up should appear with some estimated ingredients based on a general recipe, which the user will be asked to confirm/edit. If they add more specific ingredients, confidence will be higher. The numbers that come out should be necessary macro information such as calories, protein, fat, carbs. This should be where it returns the list of estimated ingredients if necessary and confirm the ingredients that the user typed: ie. eggs x2, etc. With the numbers, they should be confirmed with the user before saved. When the numbers are clearly wrong, the user should still be able to edit the data before saving or if they come back to the meal log. If the input is anything other than a food, ingredient, meal, or drink, the api should return something like "sorry, I can't detect that, try again" but make it more friendly. In terms of privacy, there should be a privacy notice on the setup page explaining macro data is through gemini and data is being stored through supabase.

### Decisions (added after review)

1. **When the call fails:** If the call fails, a message should return or the reply doesn't match what expected, a failed search message should appear and the user should have the option to exit or manually enter their data.
2. **Confidence:** Confidence should not be an output for the user, but it should be used to determine whether to estimate ingredients. It should do this by applying max confidence to ingredients directly entered by the user such as 1x banana or 3x eggs or oatmeal. If something like burrito is entered, confidence level goes down and the return should be an estimate of ingredients that can be changed like if the user got their burrito with steak or chicken.
3. **Privacy notice location:** Lets put the notice on the setup page.

---

## Cost estimate (Part E)

<!-- Run `npm run eval` in app/ and copy the "Tokens:" and "Cost" lines it prints into the blanks below. -->

- Model: `gemini-3.8-flash` (Gemini API, free tier while building; estimate uses the paid tier)
- Price per million tokens, paid tier ([Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing), checked 2026-12-10). Output includes the model's thinking tokens:
  - Until 2026-12-31 (introductory): $0.75 input / $3.75 output
  - From 2027-01-01 (standard): $1.50 input / $7.50 output
- Free tier: $0, with rate limits, and Google may use the text users type to improve its models.
- Formula: cost per call = (input tokens / 1,000,000 x input price) + (output tokens / 1,000,000 x output price); cost per month = cost per call x 20 calls a day x 30 days (600 calls)
- Average tokens per call (input / output), from eval run on 2026-12-10: 518 in / 93 out
  - Only 1 call in that run succeeded (row 12, "what's the weather tomorrow", answered "not food"); the
    other calls hit the free tier's quota (error 429). A not-food answer is short, so a real meal
    answer (several items with macros) will use more output tokens. Re-run `npm run eval` when the
    quota resets to get an average over all rows.
- Cost per call: $0.00147 at the standard price ($0.00074 at the introductory price)
- Cost per month at 20 calls a day (600 calls): $0.88 at the standard price ($0.44 at the introductory price)
- Is it worth it for my user? I would say yes, this feature adds a lot to the usability of the app
