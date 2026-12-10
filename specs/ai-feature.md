# AI feature: describe a meal in words, get estimated macros

> Lab 8. Pattern: **Extract**. Model: Gemini (`GEMINI_MODEL` in `app/.env.local`).
> Related requirements: FR-1 (log food with macros), NFR-3 (fast logging), NFR-1 (privacy).
>
> Fill in each section in your own words. Replace the `_..._` lines with your answer.
> The questions under each heading are only prompts; delete them when you are done if you like.

## Spec (one paragraph)

<!--
The lab asks for one paragraph covering: what goes in, what comes out,
what the user does with it, and what happens when the model is wrong.
Write the sections below first, then join them into this paragraph.
-->

_Write your one-paragraph spec here._

---

### What goes in

<!-- What does the user type? One meal or a whole day? Are amounts required ("2 eggs") or can they be vague ("some rice")? Is there a length limit? -->

_..._

### What comes out

<!-- The four numbers: calories, protein (g), fats (g), carbs (g). Anything else? A list of the items found? A confidence level? Every field you add is one more thing to check in the eval. -->

_..._

### What the user does with it

<!-- Do the numbers fill in your existing food-entry form for the user to check and edit before saving, or save straight away? How does this help the ~7 second target in NFR-3? -->

_..._

### When the model is wrong

<!-- What does the user see, and how do they recover, when:
     - the numbers are off (e.g. 300 cal for a 900 cal burrito)?
     - the input is not food at all ("what's the weather")?
     - the call fails or times out, or there is no API key? -->

_..._

### Privacy

<!-- NFR-1: user data is not shared with third parties without consent. The meal text is sent to Google. What will you tell the user, and where in the app? -->

_..._

---

## Cost estimate (Part E, fill in after the eval)

<!-- Use the token counts from your eval run and Gemini's current published price (paid tier, even if you use the free tier). -->

- Model: _..._
- Average tokens per call (input / output): _..._
- Price per million tokens (input / output): _..._
- Cost per call: _..._
- Cost per month at 20 calls a day: _..._
- Is it worth it for my user? _..._
