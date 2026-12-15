# Sprint 2 Review

## Report

**Plan goal:** Turn the first version into a real system: data that persists with access rules, a safe way to change it, and an AI feature that has been tested. (From the Sprint 2 assignment; there is no `sprints/sprint-2-plan.md` in the repo. The Sprint 2 plan was a discussion post.)

**What was produced:**
- Architecture diagram: [architecture/diagram.md](architecture/diagram.md), plus [data-flow.md](architecture/data-flow.md) and [code-base-analysis.md](architecture/code-base-analysis.md) (Lab 5)
- ERD with 7 tables: [architecture/erd.md](architecture/erd.md), [schema.sql](architecture/schema.sql), [seed.sql](architecture/seed.sql) (Lab 6)
- Row level security: [architecture/policies.sql](architecture/policies.sql) enables RLS on every table in a loop; two-account drill recorded in the Lab 6 files
- Supabase connection with email sign-in; profile, meals, workouts stored in the database (commit 70faeff)
- Food lookup via Open Food Facts through a server route (commit 49eedb7); progress graph for weight and body fat (commit 0e41ceb)
- Automated tests: 23 test files in `app/` using Vitest; GitHub Actions workflow [.github/workflows/test.yml](.github/workflows/test.yml) runs them on every push and pull request (Lab 7)
- Pull requests: 7 merge commits in the window (#1 to #7 by merge; #8 to #17 are also numbered PRs in commit titles)
- AI feature "describe a meal" using Gemini: [specs/ai-feature.md](specs/ai-feature.md) and [specs/ai-eval.csv](specs/ai-eval.csv) with 12 test cases (Lab 8)
- Spec updates: [specs/v1-spec.md](specs/v1-spec.md), [specs/user-stories.md](specs/user-stories.md), [specs/v1-tasks.md](specs/v1-tasks.md)
- Deployed app: https://dmcveigh-systems-app-nine.vercel.app/ (linked in README.md)
- Visual theme update: dark and light modes, accent themes, rings, bottom nav (commit 1addb3a)

**When the work happened:** 95 commits across 8 days with commits (Nov 24 to Dec 10). Busiest days: Nov 25 (30 commits, Lab 4 build), Dec 3 (27, Lab 6 database and RLS), Dec 1 (16, Lab 5), Dec 8 (12, Lab 7 testing and CI). Gaps with no commits: Nov 26 to Nov 29, Dec 4 to Dec 7. Only Dec 9 and 10 have work after the Lab 7 CI.

**Where it got stuck:**
- Dec 8: the "run tests on every push with GitHub Actions" commit was reverted (549da14), then the revert was reverted (feab721). The workflow was in and out within one day.
- Dec 8: a test was broken on purpose (daily floor 800) and then fixed (back to 1,200); this was the Lab 7 exercise, so it was planned.
- Dec 3: "Grant signed-in users access to tables (Data API permissions)" (2613bea) and "Show the reason when data fails to load" (b4b4e4e) came right after the Supabase connection commit, which points to a permissions problem after first connecting.
- Smaller corrections: Q5 date in Lab 6 queries (e343ea2), a line reference in data-flow.md (e2bba05), dark-mode text fix (694a673).
- Dec 4 to Dec 7 has no commits.

**SDLC phases covered:**
- Analysis: updates to requirements and user stories (Nov 24 to 25); AI feature spec and decisions in `specs/ai-feature.md`
- Design: Lab 4 mockups, Lab 5 architecture diagrams, Lab 6 ERD and normalization check, the Dec 10 theme
- Implementation: Next.js app, Supabase connection, food lookup, progress graph, Gemini meal description
- Testing: 23 test files; GitHub Actions on push; RLS two-account drill; API failure tests (`api-test.md`); AI eval of 12 cases
- Deployment: Vercel app at the public URL; Lab 7 version label on every page and `deploys.md`

**Against the plan:** The assignment's deliverables compared with the repo:
- Architecture diagram of own system: present.
- ERD plus database with RLS on every table: present (`policies.sql` enables RLS on all tables).
- At least two merged PRs and at least three automated tests on every push: present (merged PRs listed above; workflow file and Vitest tests present).
- AI feature with at least ten evaluated test cases: `specs/ai-eval.csv` has 12 cases. README links to `specs/ai-eval-results.md`, which does not exist in the repo, so that link is broken. `specs/ai-feature.md` still has an HTML comment in the cost estimate section asking for token and cost lines to be pasted from `npm run eval`.
- Updated spec per feature: spec files present; not checked line by line.
- Deployed system at a public URL in README.md: present.
