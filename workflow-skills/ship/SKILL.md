---
name: ship
description: "Ship an approved pull request: merge, close its issues, clean up branches, deploy, and name the next ticket. Use only when the user says 'ship', or tells you to merge a pull request."
---

# Ship

The user has approved a pull request. Do every step below without asking again, and stop only where a step says to ask.

## 1. Check the merge gate

All of these must hold for the pull request's latest commit:

- The local branch has no uncommitted or unpushed work (`git status --short`, `git log @{u}..`).
- The pull request head is the commit that was reviewed and verified.
- Required checks are green. If the repo has no checks, say so in the report.
- The branch is up to date with its base and GitHub reports it as mergeable.

Fix what is mechanical: push, or merge the base branch in and wait for the checks. If the fix changes behaviour, or the gate still fails, ask the user with the harness's question tool and leave the pull request open.

## 2. Merge

Use the merge method the repo's recent merged pull requests used. Pin the merge to the head commit you checked. Use the T3 Code pull request tools when they are listed, and `gh` otherwise. Never bypass branch protection.

## 3. Close the work

- Confirm the spec issue and every ticket the pull request implements are closed. Close each one the merge left open, with a comment that links the pull request.
- File each open review follow-up as its own ticket, with the label the repo's triage doc gives. A follow-up that lives only in a comment is lost.
- Post one closing comment on the spec issue: what shipped, the merge commit, and where the verification evidence is.

## 4. Clean up

- Delete the merged branch and the per-ticket branches that fed it, on the remote and locally.
- Remove the worktrees of those branches.
- Fast-forward the default branch in the user's main checkout. If uncommitted edits there block the pull, leave them alone and report them.

Delete only branches whose commits are in the default branch. Leave every other branch and worktree alone.

## 5. Deploy

If the repo's `AGENTS.md` or `CLAUDE.md` has a deploy section, follow it, including on a linked T3 Code environment. Then run the smoke check it names, or the verify skill's shortest check against the deployed copy. If the repo has no deploy section, skip this step and say so.

A failed deploy or smoke check does not undo the merge. Report it first, with the output.

## 6. Report

Give the user, in this order:

1. The merge commit and the pull request link.
2. The deploy result, or that there was none.
3. The issues closed and the follow-up tickets filed.
4. Anything you left alone and why.
5. What is next, by calling the Skill tool with `whats-next`.
