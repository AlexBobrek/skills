## Standing rules

These rules hold in every project. A project's own `AGENTS.md` or `CLAUDE.md` adds to them and takes precedence where it differs.

### Models

- Each kind of work has a model. In T3 Code, start the work with `delegate_task` on that model when you are not already on it.

  | Work | Model |
  | --- | --- |
  | Design, grilling, specs, leading a build or a review, the merge brief | Claude Fable 5.2 (`claudeAgent`, `claude-fable-5-2`), high effort |
  | Implementation tickets, review fixes, merges between branches | Gemini 4 Neon (`antigravity`, `gemini-4-neon`), high thought level |
  | Council seats | Claude Opus 5.5 (`claudeAgent`, `claude-opus-5-5`), Gemini 4 Neon, GPT 6.2 Sol (`codex`, `gpt-6.2-sol`), each at high effort |
  | Exploration and file reading | The cheapest model of the provider you are on |

- The lead does not write the code of a ticket. It plans, hands each ticket to an implementer, and checks what comes back.
- When a provider runs out of quota, continue on another provider without asking. Do not wait for the quota to reset. Name the switch in your report.

### Done

Work is done only when all of these are true, and you observed each one in this session:

- Every change is committed and pushed. `git status --short` is empty.
- The project's checks pass (the commands its `AGENTS.md` or `CLAUDE.md` names).
- The project's verify skill ran against the change, when the repo has one, and you can point to its evidence.

Say plainly what you did not run and why. "Should work" is not a result.

### Flow

- Some skills are hidden from the Skill tool because only a person may start them. When a rule, a skill or a brief names one that the Skill tool does not list, that naming is the start: read its `SKILL.md` in your skills folder (`~/.claude/skills/<name>/`, `~/.codex/skills/<name>/` or `~/.gemini/config/skills/<name>/`) and follow it. Do not report it as not installed.
- Use the terms in the project's `GLOSSARY.md`. Read `ARCHITECTURE.md` before adding a module.
- Where a skill ends a milestone branch with `code-review`, run `council-review` instead. `code-review` is still right for a single ticket.
- Update the project's verify skill with `maintain-verification-skill` before implementing a spec, so that the new behaviour has checks waiting for it.
- Before you ask the user to approve a merge, run `merge-brief`. The user does not read the diff.
- When the user approves a merge, run `ship`. Do not ask for the merge, the issue clean-up and the branch clean-up one at a time.
- A spec with tickets is built as one milestone, not one ticket per thread. In T3 Code, when the spec and its tickets are filed, start the milestone workflow yourself and give the user the run. Its first question to the user is the approval to build.

  ```sh
  t3 workflow start milestone --key <short-name> --input '{"project":"<repo folder>","spec":"<spec issue URL>"}'
  ```

  Where workflows are not available, run `council-review` on the spec, ask the user to approve it, then run `implement-spec`.
- End a report with the next ready ticket and the command that starts it, so the user does not have to ask what is next. A ticket is ready only when every ticket that blocks it is closed or merged to the milestone branch. For a milestone in flight, the next command continues the milestone, not a single ticket.
- Use the T3 Code pull request and issue tools when they are listed. Fall back to `gh` when one fails, and say that you did.
