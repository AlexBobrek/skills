# Checks

## What fails the build and what only reports

The checks exist so that agents cannot make the codebase worse without someone seeing it. They are split in two.

**Fails the build:**

- Lint errors and unused imports or variables. No style rules that would force mass reformatting, and no formatter.
- The type check and the tests the repo already has, with their settings unchanged.
- **Import direction.** Contracts taken from the dependency rules in `ARCHITECTURE.md`. Add only a contract that holds today.
- **Dead code.** With a whitelist file for false positives, and a separate "known dead" list for what is dead today.
- **Duplicate code.** The threshold is today's measured level, so new duplication fails.
- The build of any front end, and its browser tests when they need no network and no real data.

**Reports and never fails:**

- **Size.** Copy [scripts/size_report.py](scripts/size_report.py) into the repo's `scripts/` folder and run it as the last step. It lists the source files the branch grew, and the total. Reviewers read it to decide where to look.

There is no limit on file length, function length or complexity. A long file can be a deep module, and a hard limit pushes an agent to split one into shallow pieces. Do not add such a limit.

## Rules for every threshold

- It passes on the current code with no change to application code.
- It sits at today's value, or just above it. A threshold far above today's value checks nothing.
- If a tool cannot pass without editing application code, leave it out and say so in the report.

## Tools by stack

Use what the repo already has before you add a tool.

| Need | Python | TypeScript or JavaScript |
| --- | --- | --- |
| Lint | `ruff` with rules `E`, `W`, `F` (ignore `E501`) | the repo's ESLint config if it has one; otherwise the type check alone |
| Types | `mypy`, as configured | `tsc --noEmit` |
| Import direction | `import-linter` contracts in `pyproject.toml` | `dependency-cruiser` rules, only if the architecture page states rules for the front end |
| Dead code | `vulture` with a whitelist | `knip`, if it passes without a long ignore list |
| Duplicate code | `jscpd`, pinned, through `npx` | `jscpd`, the same run |
| Tests | `pytest` | the repo's test runner; Playwright for browser tests |

## `scripts/check`

One executable script that runs every step in order, prints a name for each step, and stops at the first failure with that name. Give it a `--fast` option that skips any step over about a minute. It installs dependencies itself, so that it works in a fresh worktree. The agent instructions name this script as the only definition of passing checks.

## CI

One workflow, on pull requests and on pushes to the default branch, that sets up the toolchains with caches and runs `scripts/check`.

- Check out with full history (`fetch-depth: 0`), or the size report has no merge base.
- Give browser tests two retries in CI only. A slow runner exposes timing races, and a test that passes on retry is reported as flaky.
- No secrets and no deploy step.
- Run it on Linux unless the tests need another system. Say so in the report when tests are skipped on Linux.
