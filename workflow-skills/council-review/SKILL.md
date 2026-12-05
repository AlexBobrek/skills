---
name: council-review
description: "Council review: three read-only reviewers, one each from Claude, Gemini and Codex, each with its own seat, under a round budget. Use when the user says 'council review', or when a skill or workflow needs a spec or a branch reviewed before a gate."
---

# Council review

A council is three reviewers from three providers. Each holds one **seat** and reviews for that seat only. You are the lead: you brief the seats, check their findings against the source, get the agreed ones fixed, and keep the diff small.

The subject is one of:

- **code**: the changes on a branch since a fixed point.
- **spec**: a spec, its tickets and its module plan, before any code exists.

## 1. Prepare

Fix what you already know is wrong and run the project's checks first. A council does not review code that fails its own checks.

For **code**, find the fixed point (the PR base, or the default branch) and use one diff command for every round: `git diff --merge-base <fixed-point>`, plus untracked files from `git ls-files --others --exclude-standard`. Collect the spec and tickets the branch implements, and the results of the checks and of the project's verify skill.

For **spec**, collect the spec, the tickets with their blocking edges, and the module plan (the modules the spec will add, change and delete).

## 2. Seat the council

Read [SEATS.md](SEATS.md) for what each seat looks for and which files it reads.

| Subject | Seat | Model |
| --- | --- | --- |
| code | Spec | Claude Opus 5.5 |
| code | Architecture and standards | Gemini 4 Neon |
| code | Bugs | GPT 6.2 Sol |
| spec | Testability | GPT 6.2 Sol |
| spec | Architecture | Gemini 4 Neon |

A spec gets two seats. Every seat starts with a fresh context, and no seat goes to the thread that wrote the subject. A seat may run on the model that wrote the code, because the other two seats do not.

The standing rules give each model's provider and id. In T3 Code, call `orchestrator_capabilities` to confirm they are offered; when one is gone, take that provider's strongest current model and say so in the report. Use high effort, never the top effort tiers. Start every seat in the same turn with `delegate_task` (`role: "review"`, `mode: "async"`, shared checkout). Elsewhere, use the harness's subagents, each with a fresh context window, and name the providers you could not reach in the report.

**A provider that is unavailable or out of quota does not stop the council.** Give its seat to another provider in a fresh context and write `moved to <provider>` in the results table. Do not wait for a quota reset.

Edit no file in the checkout while a seat is reviewing it.

## 3. Brief each seat

A seat starts with no history, so the brief carries everything:

```
Review only. Do not edit, commit, push, comment, or start subagents.
Seat: <seat name>. Review for this seat only: <the seat's section of SEATS.md, pasted in full>
Repo: <absolute path>  Base: <sha>  Diff: <diff command>  (spec subject: links to the spec and tickets)
Intent: <one or two sentences>  Out of scope: <what this change leaves alone>
Checks run: <commands and results>
Read the surrounding code, not only the diff.
Severity: blocker = the intended case is wrong. should = a real defect callers or maintainers will hit, inside the intent. nit = everything else.
Ask for a new test only when you name the regression it stops and why existing checks miss it.
Reply in this form:
VERDICT: APPROVE or CHANGES
<seat letter><n> [blocker|should|nit] <file>:<line> <claim>. Evidence: <code path, command output, or reproduction>. Fix: <smallest fix>
```

Ids are stable across rounds: `S1` for Spec, `A1` for Architecture, `B1` for Bugs, `T1` for Testability.

## 4. Check every finding yourself

Start as soon as the first seat reports. For each finding, read the code it cites and decide:

- **Agree.** A blocker needs proof before a fix: a failing test, a command's output, or the exact code path. A finding you cannot reproduce or trace is not agreed.
- **Disagree.** Write why, citing a file and line, a test, or output.
- **Decline.** A nit, or outside the intent. One line, listed as a follow-up.

Keep a ledger of id, severity and outcome (`fixed`, `disagree`, `declined`).

## 5. Fix

Give all agreed findings to one fresh implementer subagent. Tell it to make the smallest fix, and to prefer deleting or narrowing code over adding a helper, an option or a guard. Then run the checks again, and run the project's verify skill again when behaviour changed.

Compare `git diff --shortstat <fixed-point>` before and after. If the review grew the diff, cut before the next round. Add no test and extract no helper to satisfy a nit.

For a **spec** subject, the fix is an edit to the spec, the tickets or the module plan.

## 6. Rounds

The budget is **two rounds**. It is three for code that handles money, data loss, authentication or a migration.

Round 2 happens only when a fix changed behaviour or a blocker or should is still open. It goes only to the seats that raised those findings. Send the round 1 brief, the ledger, and the change since round 1, and ask each seat to mark its old ids `resolved` or `still open: <reason>` and to review only the changed code.

The council is done when no blocker or should is open. A round that returns only nits ends it.

If a finding is still disputed when the budget ends, ask the user with the harness's question tool. Give each side in two or three lines and put your recommendation first. The end of the budget is not an approval.

## 7. Report

When the subject has a pull request, add this section to its description. Do not post it as a comment.

```markdown
## Council review

Rounds: 2

| Seat | Reviewer | Round 1 | Round 2 |
| --- | --- | --- | --- |
| Spec | Claude Opus | CHANGES (1 should) | APPROVE |
| Architecture and standards | Gemini Neon | APPROVE (2 nits) | not run |
| Bugs | GPT Sol | CHANGES (1 blocker) | APPROVE |

Fixed: B1, S1. Declined: A1, A2 (nits, listed as follow-ups).
```

Then tell the user: the verdict, what was fixed, what was declined and why, the diff size before and after, any seat that moved, and any follow-up you filed as a ticket. File each declined finding worth keeping as a ticket, so that it does not live only in a comment.
