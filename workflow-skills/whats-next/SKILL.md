---
name: whats-next
description: "Report what to work on next, from the issue tracker and the repo's branches. Use when the user asks 'what's next', asks for next steps, or asks to review progress."
---

# What's next

Read only. Change nothing in the repo or the tracker.

## Gather

Use the tracker doc the repo names (usually `docs/agents/issue-tracker.md`) and its triage labels.

1. Fetch the default branch.
2. Open pull requests: checks, review state, and whether each waits on the user.
3. Open issues, by label:
   - `ready-for-human`: read each one far enough to tell the user what to do.
   - `ready-for-agent`: keep those with no open blocker. Group them under their spec issue.
   - Blocked tickets: name the blocker.
   - Issues with no triage label.
4. Work in flight: branches and worktrees with commits that are not in the default branch, and uncommitted changes in the main checkout.

## Report

Lead with one recommendation, then these lists. Leave out a list that is empty. Keep the report under 200 words.

- **Needs you.** Each item with the exact action, such as the question to answer or the step to run and paste back.
- **Ready for agents.** Each spec or ticket with the command that starts it, such as `$implement-spec #97`.
- **In flight.** Each open pull request or unmerged branch and what it waits on.
- **Untriaged.** Issues with no label, if any.

Use the terms in `GLOSSARY.md`.
