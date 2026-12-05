---
name: project-setup
description: "Bring a repo up to the standard agent workflow: agent instructions, glossary, architecture page, one check script, CI, a verify skill and T3 Code config."
disable-model-invocation: true
---

# Project setup

Give a repo everything the standard workflow assumes, so that agents can build, check, verify and review in it without the user steering. The result is one pull request that passes its own CI.

The skill has two branches. An **existing project** has code and tests: follow the steps below. A **new project** has no code yet, or no repo: read [NEW-PROJECT.md](NEW-PROJECT.md) first, because several pieces wait until there is something to check.

`AlexBobrek/swu-analysis` is the reference: its `AGENTS.md`, `ARCHITECTURE.md`, `scripts/check`, `.github/workflows/ci.yml` and `t3.json` show each piece for a Python package with a web front end.

## 1. Explore

Read the repo and fill in this table. Run the existing tests once so you know they pass before you change anything.

| Piece | Look for |
| --- | --- |
| Stacks | Languages, package managers, how tests and type checks run today |
| Agent instructions | `AGENTS.md` or `CLAUDE.md`, and what it already covers |
| Glossary | `GLOSSARY.md`, or the older `CONTEXT.md` |
| Decisions | `docs/adr/` |
| Skill config | `docs/agents/` |
| Architecture page | `ARCHITECTURE.md` |
| Checks | One script that runs everything, and what CI runs |
| Verify skill | `.claude/skills/verify-*/` |
| T3 Code config | `t3.json` |
| Deploy | Where the project runs, and the commands that update it |
| Real data | Any default path to the user's real database, accounts or files |

Tell the user what is present and what is missing, in one short table. Ask only for what the repo cannot tell you: the deploy target, and whether a default path holds real data.

## 2. Build

Work on a branch. Change no application code. Take the pieces in this order.

1. **Skill config.** Follow the `setup-matt-pocock-skills` skill for `docs/agents/`, with its defaults: GitHub Issues, the default triage labels, one context. Rename a `CONTEXT.md` to `GLOSSARY.md` and update every reference. Create the triage labels that are missing in the tracker.
2. **Architecture page.** Give a fresh subagent the brief in [ARCHITECTURE-BRIEF.md](ARCHITECTURE-BRIEF.md). It writes `ARCHITECTURE.md` from the code as it is.
3. **Checks.** Follow [CHECKS.md](CHECKS.md) to write `scripts/check` and the CI workflow. Turn the dependency rules of the architecture page into import contracts.
4. **Verify skill.** If the repo has none and the project has something to run, call the Skill tool with `create-verification-skill`. If it has one, leave it and name its command in the agent instructions.
5. **T3 Code config.** Write `t3.json` with `defaultThreadEnvMode` set to `worktree`, a setup action that installs every dependency a fresh worktree needs (`runOnWorktreeCreate: true`, `async: false`), and actions for the check script. Add no action that starts the app against real data. The file only offers the actions, and the T3 Code settings page has no import from it: when `t3_project_update` is listed, save the same actions to the project with it, and read the project back to confirm.
6. **Agent instructions.** Write or extend the repo's `AGENTS.md` (or `CLAUDE.md` if that is the file the repo uses) with the sections in [AGENTS-TEMPLATE.md](AGENTS-TEMPLATE.md). Keep what the file already says that is still true. Keep it under about 80 lines: it loads into every session.

## GitHub settings

The workflow file is not the whole of CI. Check each of these on GitHub and fix what you can with `gh`:

- GitHub Actions is enabled for the repo, and the first run of the workflow appears on the pull request.
- The triage and `wayfinder:` labels exist.
- The repo's automated pull request review (Codex, or whichever the user has) covers this repo. If you cannot tell, say so in the report.
- Whether the default branch can require the CI check before a merge. Small fixes may merge automatically only when it does. If the user's GitHub plan does not allow that rule on this repo, say so, and the merge stays with the user.

## 3. Prove

1. Run `scripts/check` and make it pass with no change to application code.
2. Open a pull request with the `pr` skill's body. Say plainly which checks you left out and why.
3. Call the Skill tool with `babysit-pr` and stay until CI passes. A test that fails only on the CI runner is a timing race until shown otherwise: read the failure, fix the test's wait, and do not delete or skip it.
4. Report: the pull request, each piece added, each piece left out, the worst offenders the checks found (largest files, duplicated blocks, dead code) as candidates for refactor tickets, and any step only the user can do.

The setup is done when CI is green on the pull request. Merging it is the user's decision.
