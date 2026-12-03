-- seed.sql: fake practice data (Lab 6). Nothing here is real personal data.
--
-- IMPORTANT: every row must belong to a real user (user_id -> auth.users), so create test user A
-- first in Supabase: Authentication -> Users -> Add user. Then run schema.sql, then this file.
-- All seed rows are given to the FIRST user created (user A). If no user exists yet, this script
-- stops with a message and inserts nothing.
--
-- Run this file once. Running it twice will fail on the unique rules (profile, training_day), which
-- protects you from duplicate seed data.

do $$
declare
  uid uuid;
begin
  select id into uid from auth.users order by created_at limit 1;
  if uid is null then
    raise exception 'No users yet. Add test user A under Authentication -> Users, then run this again.';
  end if;

  insert into profile (user_id, sex, birth_date, height_in, weight_lb, training_intensity)
  values (uid, 'male', '2004-03-14', 70, 175, 'moderate');

  -- Two finished goals and one active one (history of goals).
  insert into goal (user_id, direction, target_amount_lb, target_date, status, created_at) values
    (uid, 'cut',  5,  current_date - 120, 'achieved',  now() - interval '150 days'),
    (uid, 'bulk', 4,  current_date - 60,  'abandoned', now() - interval '110 days'),
    (uid, 'cut',  10, current_date + 70,  'active',    now() - interval '20 days');

  insert into training_day (user_id, weekday, kind) values
    (uid, 0, 'rest'),
    (uid, 1, 'heavy'),
    (uid, 2, 'rest'),
    (uid, 3, 'heavy'),
    (uid, 4, 'rest'),
    (uid, 5, 'heavy'),
    (uid, 6, 'rest');

  insert into meal (user_id, name, calories, protein_g, fats_g, carbs_g, eaten_at, source) values
    (uid, 'Oatmeal with banana',        380, 12, 7,  68, now() - interval '3 days 4 hours', 'hand'),
    (uid, 'Chicken burrito bowl',       720, 48, 22, 74, now() - interval '3 days',         'photo'),
    (uid, 'Greek yogurt and berries',   210, 20, 3,  28, now() - interval '2 days 5 hours', 'hand'),
    (uid, 'Dining hall pasta',          650, 24, 18, 92, now() - interval '1 day 3 hours',  'photo'),
    (uid, 'Protein shake',              180, 30, 3,  8,  now() - interval '2 hours',        'hand');

  insert into workout (user_id, performed_on, exercise, weight_lifted_lb, calories_burned) values
    (uid, current_date - 6, 'Back squat',     225, 180),
    (uid, current_date - 4, 'Bench press',    165, 150),
    (uid, current_date - 4, 'Barbell row',    135, 120),
    (uid, current_date - 2, 'Deadlift',       275, 200),
    (uid, current_date,     'Overhead press', 95,  110);

  -- The files do not exist in Storage yet; these paths are placeholders for practice.
  insert into progress_photo (user_id, storage_path, saved_on) values
    (uid, uid || '/seed-week-1.jpg', current_date - 28),
    (uid, uid || '/seed-week-2.jpg', current_date - 21),
    (uid, uid || '/seed-week-3.jpg', current_date - 14),
    (uid, uid || '/seed-week-4.jpg', current_date - 7),
    (uid, uid || '/seed-week-5.jpg', current_date);

  -- A slow downward weight trend, plus a couple of body fat readings, for the progress graph.
  insert into progress_entry (user_id, recorded_on, kind, value) values
    (uid, current_date - 28, 'weight',   181.0),
    (uid, current_date - 21, 'weight',   179.6),
    (uid, current_date - 14, 'weight',   178.2),
    (uid, current_date - 7,  'weight',   176.8),
    (uid, current_date,      'weight',   175.4),
    (uid, current_date - 28, 'body_fat', 19.5),
    (uid, current_date,      'body_fat', 18.6);
end $$;
