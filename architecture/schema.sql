-- schema.sql: tables for the Fitness and Calorie Tracker (Lab 6)
-- Matches architecture/erd.md. Run once in the Supabase SQL Editor (dev project).
-- Row level security is turned on in policies.sql, not here.
--
-- Every table has user_id -> auth.users(id). "on delete cascade" means that if a user is
-- deleted, all of their rows go with them (NFR-5: the user can delete all of their data).

-- One profile per user (biometrics). Age is calculated from birth_date in the app.
create table profile (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null unique references auth.users (id) on delete cascade,
  sex                text not null check (sex in ('male', 'female')),
  birth_date         date not null,
  height_in          numeric not null check (height_in > 0),
  weight_lb          numeric not null check (weight_lb > 0),  -- weight at last set-up
  training_intensity text not null check (training_intensity in ('light', 'moderate', 'high')),
  created_at         timestamptz not null default now()
);

-- Many goals per user over time; only one may be active at a time (index below).
create table goal (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  direction          text not null check (direction in ('cut', 'bulk')),
  target_amount_lb   numeric not null check (target_amount_lb > 0),
  target_date        date not null,
  status             text not null default 'active' check (status in ('active', 'achieved', 'abandoned')),
  created_at         timestamptz not null default now()
);

create unique index goal_one_active_per_user on goal (user_id) where status = 'active';

-- Heavy or rest, one row per weekday per user.
create table training_day (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6),  -- 0 = Sunday ... 6 = Saturday
  kind        text not null check (kind in ('heavy', 'rest')),
  created_at  timestamptz not null default now(),
  unique (user_id, weekday)
);

create table meal (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  calories    integer not null check (calories >= 0),
  protein_g   numeric not null default 0 check (protein_g >= 0),
  fats_g      numeric not null default 0 check (fats_g >= 0),
  carbs_g     numeric not null default 0 check (carbs_g >= 0),
  eaten_at    timestamptz not null,
  source      text not null check (source in ('photo', 'hand')),
  created_at  timestamptz not null default now()
);

-- One exercise per row. Calories burned is entered by hand in v1.
create table workout (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  performed_on      date not null,
  exercise          text not null,
  weight_lifted_lb  numeric not null default 0 check (weight_lifted_lb >= 0),
  calories_burned   integer not null default 0 check (calories_burned >= 0),
  created_at        timestamptz not null default now()
);

-- The image file lives in a Supabase Storage bucket; this row holds only its path.
create table progress_photo (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  storage_path  text not null,
  saved_on      date not null default current_date,
  created_at    timestamptz not null default now()
);

-- Numbers over time for the progress graph. The unit comes from kind
-- (weight = pounds, body_fat = percent), so no unit column.
create table progress_entry (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  recorded_on  date not null,
  kind         text not null check (kind in ('weight', 'body_fat')),
  value        numeric not null check (value > 0),
  created_at   timestamptz not null default now()
);

-- Indexes for the lookups the app does most (a user's rows, newest first).
create index meal_user_eaten_idx           on meal (user_id, eaten_at desc);
create index workout_user_performed_idx    on workout (user_id, performed_on desc);
create index progress_entry_user_date_idx  on progress_entry (user_id, kind, recorded_on);

-- Permissions for the Supabase Data API (what the app uses).
-- New Supabase projects do not give signed-in users access to tables made in the SQL Editor, so
-- grant it explicitly. Only the "authenticated" role (signed-in users) gets access; "anon"
-- (not signed in) gets nothing. Row level security (policies.sql) still limits each user to
-- their own rows.
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  profile, goal, training_day, meal, workout, progress_photo, progress_entry
  to authenticated;

-- Delete my account (NFR-5). A signed-in user cannot delete themselves from the browser, so this
-- function does it for them. "security definer" means it runs with the database owner's rights,
-- but it only ever deletes the row of whoever is calling (auth.uid()), never anyone else's.
-- Every table above has "on delete cascade" to auth.users, so deleting the user deletes all of
-- their profile, goals, meals, workouts and progress rows too.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
