## Standing rules

These rules hold in every project. A project's own `AGENTS.md` or `CLAUDE.md` adds to them and takes precedence where it differs.

### Models

- Use the strongest model for design, grilling, specs, and leading a review. Use cheaper models for implementation tickets, and the cheapest for exploration and file reading.
- When a provider runs out of quota, continue on another provider without asking. Do not wait for the quota to reset. Name the switch in your report.

### Done

Work is done only when all of these are true, and you observed each one in this session:

- Every change is committed and pushed. `git status --short` is empty.
- The project's checks pass (the commands its `AGENTS.md` or `CLAUDE.md` names).
- The project's verify skill ran against the change, when the repo has one, and you can point to its evidence.

Say plainly what you did not run and why. "Should work" is not a result.

### Flow

- Use the terms in the project's `GLOSSARY.md`. Read `ARCHITECTURE.md` before adding a module.
- Where a skill ends a milestone branch with `code-review`, run `council-review` instead. `code-review` is still right for a single ticket.
- Update the project's verify skill with `maintain-verification-skill` before implementing a spec, so that the new behaviour has checks waiting for it.
- Before you ask the user to approve a merge, run `merge-brief`. The user does not read the diff.
- When the user approves a merge, run `ship`. Do not ask for the merge, the issue clean-up and the branch clean-up one at a time.
- End a report with the next ready ticket and the command that starts it, so the user does not have to ask what is next.
- Use the T3 Code pull request and issue tools when they are listed. Fall back to `gh` when one fails, and say that you did.
