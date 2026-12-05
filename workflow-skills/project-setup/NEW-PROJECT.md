# New project

A new project gets its setup in two passes, because half of the pieces describe code that does not exist yet.

## Pass 1: before any code

Run this when the idea has been shaped (`grill-with-docs`) and before the first spec is implemented.

1. **Repo.** If there is none, create a private GitHub repo with `gh repo create` and clone it under the user's workspace folder. Ask the user for the name only if the conversation has not settled one.
2. **Skill config.** `docs/agents/` and the tracker labels, as for an existing project.
3. **Glossary and decisions.** `grill-with-docs` has usually written `GLOSSARY.md` and the first ADRs already. Do not invent terms to fill the file.
4. **Agent instructions.** Write the sections that can be true today: what the project is, what to read, data safety, and the agent skills pointers. Mark Checks, Verification and Deploy as "set up in pass 2".
5. **T3 Code config.** `t3.json` with `defaultThreadEnvMode` set to `worktree`. Add the setup action in pass 2, when there are dependencies to install.

Commit pass 1 straight to the default branch of the new repo: there is nothing to review yet and no CI to run.

## The first ticket of the first spec

When `to-tickets` breaks down the first spec, its first ticket is the **walking skeleton**: the smallest end-to-end slice that runs, with the stack's package setup, one real test, `scripts/check`, and the CI workflow. Every later ticket is blocked by it. This way the first pull request of the project already runs in CI, and no feature is built without checks.

Follow [CHECKS.md](CHECKS.md) for the script and the workflow. With almost no code, start with lint, types, tests and the size report. Add the duplicate-code and dead-code checks in the same ticket with thresholds at zero findings, which is today's level.

## Pass 2: after the first milestone merges

Run the existing-project steps for what is still missing:

- `ARCHITECTURE.md`, written from the code that now exists. Before this point the module plan in the spec is the architecture.
- Import contracts from that page.
- The verify skill, through `create-verification-skill`.
- The setup action in `t3.json`, and the Checks, Verification and Deploy sections of the agent instructions.

Pass 2 is one pull request and follows step 3 of the skill.
