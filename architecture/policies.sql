-- policies.sql: row level security (RLS) for every table (Lab 6, Part D)
-- Rule: a signed-in user can select, insert, update, and delete only rows where
-- user_id = auth.uid() (the id of whoever is signed in). Nobody else's rows are visible.
-- Run once in the Supabase SQL Editor, after schema.sql.
--
-- Two things to know:
--  * RLS on + no policy = nobody can see anything. A policy is what grants access.
--  * The SQL Editor and Table Editor run as an admin and bypass RLS, so you still see all rows
--    there. RLS applies to requests that come from your app (signed-in users).
--
-- (select auth.uid()) is written in parentheses on purpose: Postgres then evaluates it once per
-- query instead of once per row, which is faster.

do $$
declare
  t text;
begin
  foreach t in array array[
    'profile', 'goal', 'training_day', 'meal', 'workout', 'progress_photo', 'progress_entry'
  ] loop
    -- 1. Turn RLS on. (To test with it off for the drill: alter table <name> disable row level security;)
    execute format('alter table %I enable row level security', t);

    -- 2. Drop old copies so this script can be run again safely.
    execute format('drop policy if exists "%1$s_select_own" on %1$I', t);
    execute format('drop policy if exists "%1$s_insert_own" on %1$I', t);
    execute format('drop policy if exists "%1$s_update_own" on %1$I', t);
    execute format('drop policy if exists "%1$s_delete_own" on %1$I', t);

    -- 3. One policy per action, all for signed-in users only.
    -- USING = which existing rows you may see/change/delete.
    -- WITH CHECK = what a new or changed row must look like (can't write a row owned by someone else).
    execute format(
      'create policy "%1$s_select_own" on %1$I for select to authenticated using (user_id = (select auth.uid()))', t);
    execute format(
      'create policy "%1$s_insert_own" on %1$I for insert to authenticated with check (user_id = (select auth.uid()))', t);
    execute format(
      'create policy "%1$s_update_own" on %1$I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format(
      'create policy "%1$s_delete_own" on %1$I for delete to authenticated using (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Check it worked: should list 28 policies (4 per table) and rowsecurity = true for all 7 tables.
-- select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename;
-- select tablename, count(*) from pg_policies where schemaname = 'public' group by tablename order by tablename;
