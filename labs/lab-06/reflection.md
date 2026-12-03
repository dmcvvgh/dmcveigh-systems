# Lab 6 reflection

## What did normalization change in your design, and what problem would it have caused later?

One normalization check that I looked into was the use of the age input for user data. In my primary testing I chose to just use a static age number, however this would mean that the user's age would never change. This got swapped to asking for birthdate at initial setup so that their age can then be calculated from a datetime column. This is a more realistic use case because the user should not be expected to change their age on the app every year for simplicity sake.

## What could user B see with RLS off? Why does hiding a button in the interface not protect data?

With RLS off, user B could see data that did not belong to them (input by user A). Hiding a button within the interface will not protect data because users can publicly see the html information.

## Which file holds your secret keys, and how do you know it is not on GitHub? (Check github.com.)

My secret keys are being held on supabase and linking to the corresponding keys on vercel. These are not being stored on GitHub because GitHub is not storing the user data and that information should not be public so that the tables cannot be changed without going through the website and logging information as intended.
