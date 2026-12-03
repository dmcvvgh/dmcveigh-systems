# External API test: Open Food Facts (Lab 6, Part E)

> Fill in your own results. For each test, open DevTools (F12) -> Network, look for the request
> to **/api/food?q=...** (your route, not openfoodfacts.org), and write down its status code.

**What the API does in my app:** the "Look up a food" box on Add a meal by hand. My server route
`/api/food` calls Open Food Facts and returns only the name, brand, and calories/protein/fat/carbs
per 100 g.

## Test 0: it works
Test 0 is like a control test.
- What I searched: I searched and accessed the site like normal.
- What the screen showed: The screen displayed a listing of foods as it is intended to, with the accompanying macro data the app is meant to pull from.
- Status code of the /api/food request: 200

## Test 1: the API is down
- How I forced it (for example set `FOOD_API_URL` to `https://example.invalid/search` and redeploy,
  or change `API_URL` in `app/src/app/api/food/route.ts` temporarily): I forced the api by changing the url.
- Message the user saw:
- Status code of the /api/food request (expected 502): 502. This test was for the API being down, for instance Open Food Facts is down or can't be reached.

## Test 2: the API is slow (gives up after 5 seconds)
- How I forced it (for example point `FOOD_API_URL` at an address that never answers, like
  `http://10.255.255.1/`): I forced the api by changing the url.
- Message the user saw, and how long it took:
- Status code of the /api/food request (expected 504): 504. This test was for the API being slow (taking longer than 5 seconds).

## Test 3: the API returns something unexpected
- How I forced it (for example point `FOOD_API_URL` at a page that returns JSON in a different
  shape, like `https://api.github.com/zen` or any site that returns text): I forced the api by changing the url.
- Message the user saw:
- Status code of the /api/food request (expected 502): 502. This test was for something being returned that is unexpected (the food database sends something back that is not readable).

## Put it back
- I changed the URL back to the real one and checked it works again: yes / no

## Why does the browser never call the external API directly?
(Your answer, in your own words.)
