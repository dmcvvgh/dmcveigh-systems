# Lab 7: Team (Parts A and B)

Shared practice repo: https://github.com/dmcvvgh/lab07-dm (I am Partner A)

## Part A: Pull requests, reviewed

| Author | Pull request | Feature |
|---|---|---|
| Me | https://github.com/dmcvvgh/lab07-dm/pull/1 | Dark mode toggle |
| Partner | https://github.com/dmcvvgh/lab07-dm/pull/2 | Trash can (move to trash, restore, delete forever) |

## Part B: Merge conflict

| Author | Pull request | Change |
|---|---|---|
| Partner | https://github.com/dmcvvgh/lab07-dm/pull/3 | Title changed to "Whitworth Problem Tracker" (merged first) |
| Me | https://github.com/dmcvvgh/lab07-dm/pull/1 | Dark mode button, on the line next to the title, conflicted with #3 |

### How the conflict happened and how we resolved it

Kai's PR to change the title impacted one line and my PR added a dark mode button. However, since I merged Kai's PR first, Git could not combine them alone. Therefore, I looked at the conflict markers and chose to keep both and pushed a fix.

