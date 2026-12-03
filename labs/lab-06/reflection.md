# Lab 6 reflection

## What did normalization change in your design, and what problem would it have caused later?

One normalization check that I looked into was the use of the age input for user data. In my primary testing I chose to just use a static age number, however this would mean that the user's age would never change. This got swapped to asking for birthdate at initial setup so that their age can then be calculated from a datetime column. This is a more realistic use case because the user should not be expected to change their age on the app every year for simplicity sake.

## What could user B see with RLS off? Why does hiding a button in the interface not protect data?

With RLS off, user B could see data that did not belong to them (input by user A). The key reason for having RLS on is so people can't send requests to the database to access information from any user.

## Which file holds your secret keys, and how do you know it is not on GitHub? (Check github.com.)

Github does therefore not list the key in the app/ folder since it is mentioned in .gitignore I opened my repo on GitHub, went into app/, and .env.local wasn't listed.
