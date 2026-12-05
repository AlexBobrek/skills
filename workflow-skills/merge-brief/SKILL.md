---
name: merge-brief
description: "Merge brief: one screen plus sized evidence, for a user who approves merges and does not read code. Use before asking the user to approve a merge, or when the user asks what a pull request does."
---

# Merge brief

The user decides whether to merge and does not read the diff. Give them what they need to decide in about two minutes: one screen of text, and evidence sized to the change. Everything in it must be something you observed in this session.

Run this after the checks, the verify skill and the review have finished, and before you ask for the merge.

## 1. Size the change

Pick the first row that fits. A change that fits two rows gets the evidence of both.

| The change | Evidence to prepare |
| --- | --- |
| Touches stored data, a migration, money or prices, or deletes anything | Counts or totals before and after on a scratch copy, and how to undo it |
| Changes what a page looks like or how it behaves | A screenshot of each changed page at the size the user uses most, beside the prototype when the spec names one. One recording of the main flow, under a minute |
| Changes behaviour with no page (a command, a tool, a job) | The command and its output before and after, for the two or three cases that matter |
| Tooling, docs or refactor with no behaviour change | No artifacts. The brief says that behaviour did not change and how you know |

Use what the project's verify skill already captured. Record with the T3 Code browser recording tools when they are listed, and with the verify skill's own browser otherwise. Do not make evidence for parts of the change the user cannot see or does not need to judge: three good artifacts are better than twelve.

## 2. Write the brief

Use the terms in `GLOSSARY.md`. Keep it to one screen, in this order, and leave out a heading that has nothing under it.

```markdown
## Merge brief: <title>

**What changes for you.** <Two or three sentences about the app, not the code.>

**Asked and built.**
| Acceptance criterion | Result |
| --- | --- |
| <criterion from the spec> | Done, with evidence <n> / Not done: <why> / Changed: <how> |

**Try it yourself.** <Only what an agent could not check, such as a real phone or a real account. One line each, with where to go and what to expect.>

**Look closely.** <Stored data, money, migrations, deletes, deploy steps, and anything that cannot be undone. "Nothing" is a valid answer.>

**Checked by.** Checks: <result>. Verification: <recipes run, timings result>. Review: <council verdict, findings fixed, findings declined>.

**Size.** <Total lines the branch added to source files, against what the spec asked for. Name the largest new or grown file and why it grew.>

**Decisions I made for you.** <Each choice the spec left open, one line each.>

**Not done.** <What the pull request leaves out, and the ticket that holds it.>
```

## 3. Put it where the user reads it

1. Add the brief to the top of the pull request description, above the `pr` skill's sections.
2. When T3 Code review guides are on (`write_pull_request_guides` is listed), start a guide for the pull request. It is a second way in for the user, not a replacement for the brief.
3. Send the brief to the user in the thread, with the artifacts embedded as images or video by absolute path, each with a one-line caption saying what to look at. Number them so the brief can refer to them.
4. Ask for the merge with the harness's question tool: merge, or changes wanted. Put your recommendation first.

When the user approves, call the Skill tool with `ship`.

## What makes a brief wrong

- It says "verified" for something you did not run in this session. Say what you did not run.
- It lists what the code does. The user asked what changes for them.
- It hides a miss. A criterion that is not done goes in the table as not done.
- It buries the one risky thing among routine ones. "Look closely" holds only what deserves a second look.
