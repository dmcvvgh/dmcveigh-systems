# Lab 7: Preview deploys and rollback (Part E)

The change: a small version label, **v1.1 · Lab 7**, in the bottom-right corner of every page
([PR #8](https://github.com/dmcvvgh/dmcveigh-systems/pull/8)). It makes it easy to see which
deployment is live: the label is there on the new version and missing on the old one.

| Step | Deployment | URL | Label showing? |
|---|---|---|---|
| 1. Preview, before merging | Preview for PR #8 | https://dmcveigh-systems-app-git-claude-affectionate-frank-ee62d4-zags3.vercel.app/ | Yes |
| 2. Merged to `main` | Production | https://dmcveigh-systems-app-nine.vercel.app/ | Yes |
| 3. Instant Rollback | Rolled back to (the deployment before the label) | https://dmcveigh-systems-37ykl20s0-zags3.vercel.app/ | No |
| 4. Promoted the latest again | Promoted to Production | https://dmcveigh-systems-6jnb0jq3h-zags3.vercel.app/ | Yes |

The production URL stays the same the whole time; what changes is which deployment it serves.

## What happened along the way

While trying to roll back, I first used GitHub's **Revert** button on
[PR #7](https://github.com/dmcvvgh/dmcveigh-systems/pull/7). That merged
[PR #9](https://github.com/dmcvvgh/dmcveigh-systems/pull/9), a new commit that removed the
GitHub Actions workflow, the renamed tests, and `labs/lab-07/` from `main`. I undid it by reverting
the revert in [PR #10](https://github.com/dmcvvgh/dmcveigh-systems/pull/10), then did the
rollback in Vercel instead.

## Notes

<!-- In your own words: what you saw at each step, and how a code revert differs from a Vercel rollback. -->

