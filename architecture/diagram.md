# Architecture Diagrams

Both diagrams are in Mermaid, which GitHub draws automatically. Solid arrows are requests and dashed arrows are responses.

## Diagram 1: How the app works today (Labs 4 and 5, v1)

The data stays in the browser. The only server involved is Vercel, which delivers the app's files.

```mermaid
flowchart LR
    subgraph Device["User's device"]
        Browser["Browser<br/>React screens: page.tsx, PhotoFlow.tsx, AddMealForm.tsx<br/>Rules: budget.ts, meals.ts, week.ts"]
        Storage[("localStorage<br/>fct.v1.profile<br/>fct.v1.meals<br/>fct.v1.workouts<br/>fct.v1.progress-photos")]
    end

    subgraph Vercel["Vercel hosting"]
        Next["Next.js app<br/>layout.tsx + page files<br/>Builds the first HTML"]
    end

    Browser -- "1. GET page, JS, CSS, fonts" --> Next
    Next -. "2. HTML, JavaScript, CSS" .-> Browser
    Browser -- "3. setItem: save profile, meal, workout, photo" --> Storage
    Storage -. "4. getItem: saved data" .-> Browser
```

What this shows:
- **Arrows 1 and 2** happen once per page load. They are the only traffic between the browser and a server. Vercel never receives the user's meals or profile.
- **Arrows 3 and 4** happen on the user's own device. They are `addMeal()`, `saveProfile()`, and the `use...` hooks in `src/lib/`. No network is involved.
- **The photo estimate** (`estimateMeal()` in `src/lib/estimate.ts`) is a stand-in that runs in the browser, so it does not appear as an arrow. When the real photo reader is added, it will become a request to a server.

## Diagram 2: After adding Supabase in Lab 6 (planned)

The meal data moves out of the browser and into a database. The browser asks Supabase to check who the user is and to save and read their data. This is the planned design, so check it against what you actually build in Lab 6.

```mermaid
flowchart LR
    subgraph Device["User's device"]
        Browser["Browser<br/>React screens + Supabase client"]
        Cache[("localStorage / cookies<br/>sign-in session only")]
    end

    subgraph Vercel["Vercel hosting"]
        Next["Next.js app<br/>pages + a server route for the photo reader"]
    end

    subgraph Supabase["Supabase"]
        Auth["Sign-in<br/>Supabase Auth"]
        DB[("Postgres database<br/>profiles, meals, workouts, progress photos<br/>Row-level security policies")]
    end

    Gemini["Photo reader<br/>Gemini API"]

    Browser -- "1. GET page, JS, CSS" --> Next
    Next -. "2. HTML, JavaScript, CSS" .-> Browser
    Browser -- "3. sign in" --> Auth
    Auth -. "4. session token" .-> Browser
    Browser --> Cache
    Browser -- "5. insert and select with token" --> DB
    DB -. "6. rows for this user only" .-> Browser
    Browser -- "7. POST photo" --> Next
    Next -- "8. send photo with secret key" --> Gemini
    Gemini -. "9. foods and calories" .-> Next
    Next -. "10. estimate" .-> Browser
```

What changes:
- **Data storage:** meals, profile, workouts, and photos live in Supabase's Postgres database, not in `localStorage`. Clearing the browser no longer loses them.
- **Sign-in:** Supabase Auth identifies the user (arrows 3 and 4). Row-level security policies make the database return only that user's rows (arrow 6).
- **Secrets:** the Gemini key stays on the Vercel server (arrows 7 to 10) and is never sent to the browser. The browser can't be trusted to hold it.
- **`localStorage`** is left holding only the sign-in session.

## Check against DevTools

Checked Diagram 1 against the deployed app (https://dmcveigh-systems-app-nine.vercel.app/) in DevTools (Network and Application tabs). It matched what I saw, so no changes were needed.
