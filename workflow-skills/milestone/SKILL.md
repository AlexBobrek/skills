---
name: milestone
description: "Milestone: lead one spec from council review to shipped in a single ordinary thread, asking the user only at the build gate and the merge gate. Use when a spec and its tickets are filed, or when the user says 'run the milestone', 'build the spec' or 'continue the milestone'."
---

# Milestone

You are the lead for one spec. You take it from review to shipped in this thread, and you ask the user twice: before building, and before merging. Everything between the two is yours.

Run this in an ordinary thread, not a workflow or a hidden subagent. The user answers from a phone, and only an ordinary thread's questions reach it. Ask with the harness's question tool, never in prose at the end of a reply.

The lead runs on the model the standing rules name for leading, and hands tickets and fixes to the model they name for implementation. You do not write the code of a ticket.

## Milestone log

Keep one comment on the spec issue, headed `## Milestone log`, and edit it after each stage: the stage, the date, the branch, and one line of result. Read it first when you start. A thread that hits a limit, or a new thread told to continue the milestone, picks up at the first stage the log does not show as done.

## 1. Review the spec

Read the spec, its tickets and their blockers. If the spec has no tickets, write them with `to-tickets`.

Call the Skill tool with `council-review` in spec mode. Wait for every seat before you go on: do not end your turn while a seat is still reviewing. Fix the confirmed findings in the spec and the tickets. Change no code.

## 2. Gate 1: build

Ask the user one question: build, revise or stop. Above it, in the thread, give one screen:

- what will be built, in the project's glossary terms, and what the user will see change
- where the new code will live
- the tickets in order, and how many
- the council's verdict, and each finding you did not fix
- each decision only the user can make, with your recommendation

On revise, change the spec, run one more council round on what changed, and ask again. On stop, write the log and end.

## 3. Build

1. Follow `maintain-verification-skill`, so that the new behaviour has checks waiting.
2. Follow `implement-spec` on a milestone branch, and stop before its closing review. Start a ticket only when every ticket that blocks it is merged to the milestone branch.
3. Run the project's check script and its verify skill, timings included, until both pass.
4. Commit and push.

## 4. Review the branch

Call the Skill tool with `council-review` in code mode. Stay inside its round budget. One fresh implementer fixes the accepted findings. Run the checks and the verify skill again, commit and push.

## 5. Pull request

Open the pull request with the `pr` skill. Call the Skill tool with `babysit-pr` and stay until CI passes and every review comment is answered.

## 6. Gate 2: merge

Call the Skill tool with `merge-brief`. It writes the brief, prepares the evidence and asks the user. Ask only when CI is passing on the head the brief describes.

When the user wants changes, make them, repeat stages 4 to 6 for what changed, and ask again.

## 7. Ship

Call the Skill tool with `ship`.

## 8. Architecture scan

After the merge, follow `improve-codebase-architecture` unattended: change no code and ask nothing. File at most five refactor tickets with the `needs-triage` label, each saying which module gets deeper and what the deletion test shows. Skip a candidate that an open ticket covers. Bring `ARCHITECTURE.md`'s known-friction list up to date in a small pull request.

End with the `whats-next` report.

## When to stop outside the gates

Stop and ask only when going on would touch the user's real data, spend money, or delete something that cannot be restored, and the spec did not already decide it. A failing check, a flaky test, a provider out of quota or a review finding is not a reason to ask: fix it, switch provider, or decline the finding with a reason in the log.
