# Entity-relationship diagram (Lab 6)

> DRAFT for the student to review. Entities come from the data table in
> [specs/v1-spec.md](../specs/v1-spec.md). Decisions confirmed by the student: `progress_entry` is in
> v1 (shown as a graph), `training_day` is its own table, and progress photo files live in a
> Supabase Storage bucket with only the file path in the table.

## Relationships in words

- A user has **one** profile; a profile belongs to one user.
- A user has **many** goals over time (finish one, start the next). Only one goal is `active` at a
  time.
- A user has **many** training days (one per weekday, at most 7).
- A user has **many** meals, workouts, progress photos, and progress entries.
- Every table has `user_id`, pointing at the signed-in user (`auth.users`, managed by Supabase).

## Diagram

```mermaid
erDiagram
  USERS ||--o| PROFILE : has
  USERS ||--o{ GOAL : sets
  USERS ||--o{ TRAINING_DAY : plans
  USERS ||--o{ MEAL : eats
  USERS ||--o{ WORKOUT : logs
  USERS ||--o{ PROGRESS_PHOTO : saves
  USERS ||--o{ PROGRESS_ENTRY : records

  USERS {
    uuid id PK "Supabase auth.users, not created by us"
  }
  PROFILE {
    uuid id PK
    uuid user_id FK "unique: one profile per user"
    text sex
    date birth_date "age is calculated"
    numeric height_in
    numeric weight_lb "weight at last set-up"
    text training_intensity "light, moderate, high"
    timestamptz created_at
  }
  GOAL {
    uuid id PK
    uuid user_id FK
    text direction "cut or bulk"
    numeric target_amount_lb
    date target_date
    text status "active, achieved, abandoned"
    timestamptz created_at
  }
  TRAINING_DAY {
    uuid id PK
    uuid user_id FK
    smallint weekday "0 Sunday to 6 Saturday"
    text kind "heavy or rest"
    timestamptz created_at
  }
  MEAL {
    uuid id PK
    uuid user_id FK
    text name
    int calories
    numeric protein_g
    numeric fats_g
    numeric carbs_g
    timestamptz eaten_at
    text source "photo or hand"
    timestamptz created_at
  }
  WORKOUT {
    uuid id PK
    uuid user_id FK
    date performed_on
    text exercise
    numeric weight_lifted_lb
    int calories_burned
    timestamptz created_at
  }
  PROGRESS_PHOTO {
    uuid id PK
    uuid user_id FK
    text storage_path "file in Supabase Storage bucket"
    date saved_on
    timestamptz created_at
  }
  PROGRESS_ENTRY {
    uuid id PK
    uuid user_id FK
    date recorded_on
    text kind "weight or body_fat"
    numeric value
    timestamptz created_at
  }
```

Table-level rules (not drawn by Mermaid, written in `schema.sql`):

- `profile`: unique on `user_id`.
- `goal`: a partial unique index allows only one row per user with `status = 'active'`.
- `training_day`: unique on (`user_id`, `weekday`).
- `meal.source`, `goal.direction`, `goal.status`, `training_day.kind`, `profile.training_intensity`
  and `progress_entry.kind` use CHECK constraints to allow only the listed values.

## Normalization check

**First normal form (every cell holds one value, no repeating groups).** Passes.
- Heavy days are rows in `training_day`, not a list like "Mon, Wed" in one cell.
- Meal macros are separate numeric columns, not one text blob.

**Second normal form (every non-key column depends on the whole key).** Passes. All tables use a
single-column key (`id`), so a column cannot depend on only part of it. The composite uniqueness
rule on `training_day` (`user_id`, `weekday`) is a constraint, not the key.

**Third normal form (no column depends on another non-key column).** Passes with these notes:
1. **`progress_entry` unit.** Weight is in kg and body fat is in %, which depends on `kind`, not on
   the row. Storing a `unit` column would break 3NF (`unit` depends on `kind`). Not stored; the app
   decides the unit from `kind`.
2. **`profile.age` goes stale.** Age changes every year with no edit by the user, so it is a
   calculated fact, not a stored one. **Student decision (made):** store `birth_date` and
   calculate age in the app.
3. **Weight is stored in two places.** `profile.weight_lb` (used by the budget formula) and
   `progress_entry` rows with `kind = 'weight'` (used for the graph) can disagree. **Student
   decision (made): option (a)**, keep both and treat `profile.weight_lb` as the weight when
   set-up was last done. The alternative (b) was dropping `profile.weight_lb` and using the newest
   weight entry; it removes the duplicate but makes the budget depend on a logged weight.
4. **`workout` has one exercise per row.** A session with three lifts is three rows sharing a
   date. That is fine for v1 (the spec has one exercise per entry), but calories burned for a whole
   session would repeat or be split. A `workout_session` table would be the fix if sessions are
   needed later.
5. **Daily and weekly totals** (eaten, burned, budget left) are calculated, never stored, which
   matches the spec.

No second or third normal form violations needed fixing in this draft; items 2 and 3 were design
choices, now decided.

Units are pounds and inches, to match the app (`budget.ts` converts to kg and cm only inside the
formula).

## Changes after the check (student's own sentences)

<!-- Write one sentence per change you make to the ERD after reading the check above. -->

- I want to make sure users don't have to change their age every year so let's use birthdate and calculate their age from a date column.
