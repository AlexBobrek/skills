# Sections of the agent instructions

Write each section from what you found in the repo. Leave out a section that does not apply.

```markdown
# Repository instructions

<One sentence: what the project is and what it is made of.>

## Read before you change anything

- GLOSSARY.md: the domain terms. Use them exactly.
- ARCHITECTURE.md: the module map, the dependency rules, and where each kind
  of change goes. Update it in the same pull request when you add, remove or
  move a module.
- docs/adr/: decisions that are settled.

## Checks

scripts/check          # everything, <measured time>
scripts/check --fast   # <what it skips>, <measured time>

<What the script covers. That CI runs the same script.>

When the duplicate-code or dead-code check fails, change the code. Do not
raise the threshold or add a whitelist entry to get a pass.

There are no limits on file or function size. Good design here means deep
modules, as the codebase-design skill describes. The size report at the end
of scripts/check is input for the reviewer, not a verdict.

## Verification

<The verify skill's command, when to run it, and that passing tests are not
verification. Run maintain-verification-skill before implementing a spec.>

## Data safety

<Every default path that holds the user's real data, and the rule: never run
against it unless the user says so in this thread. Name the scratch path.>

## Done

Work is done when scripts/check passes, the verification evidence exists,
every change is committed and pushed, and the pull request body follows the
pr skill.

## Deploy

<Where it runs, the exact commands after a merge, and the smoke check. Name
the linked T3 Code environment if the target is another machine.>

## Agent skills

<The three pointers that setup-matt-pocock-skills writes: issue tracker,
triage labels, domain docs.>
```
