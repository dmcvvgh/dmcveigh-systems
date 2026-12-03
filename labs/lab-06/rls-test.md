# Two-account drill: row level security (Lab 6, Part D)

> Write your own results under each heading. Say what you did, what you saw on screen, and what
> it means. Don't write passwords or keys here.

## Setup
- Test user A and test user B (emails not needed here):
- The record A created: A created a record of a meal.

## With RLS on
- What B saw on the Today screen: B was able to access and create their own data as intended. They can see their calorie and biological information which should be kept to each user. This was the same for user A.
- What happened when B tried to view, edit, or delete A's record: B was not able to change it with RLS on.
- Why (which policy rule did this): They cannot change other rows. userid allows the user to change their own columns even when RLS is on.

## With RLS off (table: meal)
- The command I ran to turn it off: `alter table meal disable row level security;`
- What B could see: With RLS off in the meal column, users were able to see, edit, and delete information that was not theirs.
- What B could do (edit, delete)?: In this circumstance they were able to clear and change meal information from another user.
- The command I ran to turn it back on, and when: `alter table meal enable row level security;` I ran it when the test was over.
