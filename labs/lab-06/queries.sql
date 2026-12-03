-- Lab 6, Part C: five questions for the database.
-- Run each one in the Supabase SQL Editor and paste the result (or a screenshot) under it.
-- The questions are chosen by the student. Change any query to match what you want to ask.

----------------------------------------------------------------------
-- Q1. Every row in my main table, newest first.
-- Why I asked: in order to be able to sort which meals were eaten on different days
----------------------------------------------------------------------
select name, calories, protein_g, fats_g, carbs_g, eaten_at, source
from meal
order by eaten_at desc;

-- Result: see q1-result.png (5 rows, newest first: Protein shake, Dining hall pasta, Greek yogurt and berries, Chicken burrito bowl, Oatmeal with banana)


----------------------------------------------------------------------
-- Q2. Which meals were over 600 calories? (a WHERE filter)
-- Why I asked: to see which meals were the most calorie dense
----------------------------------------------------------------------
select name, calories, eaten_at
from meal
where calories > 600
order by calories desc;

-- Result: see q2-result.png (2 rows: Chicken burrito bowl 720, Dining hall pasta 650)


----------------------------------------------------------------------
-- Q3. What is each user's profile and their current (active) goal? (a join)
-- profile and goal are linked by user_id.
-- Why I asked: to introduce a join clause and show only the current goal for the user
----------------------------------------------------------------------
select p.sex, p.weight_lb, p.training_intensity,
       g.direction, g.target_amount_lb, g.target_date
from profile p
join goal g on g.user_id = p.user_id
where g.status = 'active';

-- Result: see q3-result.png (1 row: male, 175 lb, moderate, cut 10 lb by 2027-02-09)


----------------------------------------------------------------------
-- Q4. How many meals and how many calories per day? (GROUP BY)
-- Why I asked: to summarize meals eaten in a given day
----------------------------------------------------------------------
select eaten_at::date as day,
       count(*)       as meals,
       sum(calories)  as total_calories,
       sum(protein_g) as total_protein_g
from meal
group by eaten_at::date
order by day desc;

-- Result: see q4-result.png (4 days; 2026-11-28 had 2 meals totaling 1100 calories)


----------------------------------------------------------------------
-- Q5. A question my interviewee asked: "what I'm eating, when I'm eating it" (Interview 1).
-- What did I eat on one certain day, and at what time?
-- Why I asked: an interviewee wanted to see which meals they ate on which day so this query does that
-- Change the date to any day you have meals (2026-11-28 has two).
----------------------------------------------------------------------
select eaten_at, name, calories, protein_g
from meal
where eaten_at::date = '2026-11-28'
order by eaten_at;

-- Result: see q5-result.png (2 rows on 2026-11-28: Oatmeal with banana 5:40 pm, Chicken burrito bowl 9:40 pm)


----------------------------------------------------------------------
-- Optional extras from the student's list (not required by the lab)
----------------------------------------------------------------------

-- Extra A. My 5 highest-protein meals.
select name, protein_g, calories
from meal
order by protein_g desc
limit 5;

-- Extra B. Weight change since the previous measurement.
select recorded_on,
       value as weight_lb,
       value - lag(value) over (order by recorded_on) as change_since_last
from progress_entry
where kind = 'weight'
order by recorded_on;
