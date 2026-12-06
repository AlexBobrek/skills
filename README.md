# Skills

One source for the agent skills I use on all machines and in all projects.
Clone this repo once per machine, then run `install.sh` to link the skills
into Claude Code, Codex and Google Antigravity.

## Layout

```
README.md
install.sh
default-skills.txt          skill names to load for every response
standing-rules.md           instructions written into every agent's global file
<family>/                  a group of skills from one source
  skills-lock.json         optional: upstream source + hash per skill
  <skill>/
    SKILL.md
    agents/openai.yaml     optional: Codex display metadata
    …                      other files the skill refers to
```

A **family** is a top-level directory. A **skill** is a directory in a family
that contains `SKILL.md`. Skills stay one level below their family, because
Claude Code, Codex and Antigravity do not search into subdirectories of a skills directory.

Current families:

| Family | Source |
| --- | --- |
| `matt-pocock-skills` | [mattpocock/skills](https://github.com/mattpocock/skills) |
| `pstack-skills` | [cursor/plugins pstack](https://github.com/cursor/plugins/tree/main/pstack), by [poteto](https://github.com/poteto) |
| `tstack-skills` | [t3dotgg/tstack](https://github.com/t3dotgg/tstack): `babysit-pr` and `leaving-pr-comments` only |
| `workflow-skills` | Written here: `milestone`, `council-review`, `merge-brief`, `ship`, `whats-next`, `project-setup` |
| `t3-workflows` | T3 Code workflow files, copied to `~/.t3/workflows` |

## Install on a machine

```bash
git clone <this repo> ~/Workspace/skills
~/Workspace/skills/install.sh
```

`install.sh` puts one symlink for each skill into `~/.claude/skills` and
`~/.codex/skills` and `~/.gemini/config/skills` (the global skills directory
of Antigravity):

```
~/.claude/skills/tdd  →  <repo>/matt-pocock-skills/tdd
~/.claude/skills/unslop  →  <repo>/pstack-skills/unslop
```

It also reads `default-skills.txt` and writes a marked section into
`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md` and `~/.gemini/GEMINI.md`.
`unslop` is listed there, so each agent applies its writing rules to every
response. Claude loads the linked skill as an import. Codex and Antigravity
read the linked skill at the start of each task.
The section ends with a scope paragraph: the default skills apply only to
prose that the agent writes, and a format from the user or an invoked skill,
a glossary term, or the conventions of an edited document take precedence.
After that paragraph the installer appends `standing-rules.md`: the model
routing, the definition of done and the flow rules that hold in every
project. Edit that file and rerun the installer to change them.
The installer preserves instructions outside the marked section and replaces
only that section on later runs. Removing a name from `default-skills.txt` and
rerunning the installer removes its default instruction but keeps its skill
link. Start a new agent session after changing defaults.

To use other target directories, give them as arguments:

```bash
./install.sh ~/.claude/skills ~/.agents/skills
```

Custom targets get skill links. When an argument names either standard target
(`~/.claude/skills`, `~/.codex/skills` or `~/.gemini/config/skills`), its instruction file is updated too.

To see the changes before they occur, set `DRY_RUN=1`.

The script is safe to run again. It:

- adds links for new skills
- removes links into this repo whose skill no longer exists
- does not touch other items in the target directory, so skills that are
  local to one machine can stay there
- stops if two families have a skill with the same name

Run `install.sh` again after each `git pull` that adds, removes or renames a
skill. A change to an existing skill needs no step, because the link points
at the files in this repo.

The installer reports the family for each new link, such as
`link unslop (pstack-skills)`.

## Add a family

1. Make a top-level directory, for example `my-skills/`.
2. Put each skill in it as `my-skills/<skill>/SKILL.md`.
3. If the skills come from another repo, keep a record of the source (for
   example a `skills-lock.json`) in the family directory.
4. Run `./install.sh`.

## Update `matt-pocock-skills` from upstream

`matt-pocock-skills/skills-lock.json` gives the upstream `skillPath` of each
skill. Upstream groups skills into category directories
(`skills/engineering/tdd`), but this repo keeps them flat
(`matt-pocock-skills/tdd`). To update, copy each upstream skill directory over
the one in this repo, then review the diff. Record the upstream commit in
`syncedCommit`. The `computedHash` values date from the first import and are
not updated.

Last synced on 2026-12-05. Keep these local differences when you update:

- `grilling`, `wayfinder` and `domain-modeling` carry the route-decision
  edits from commit `a4176d7`: the user decides route decisions, the agent
  decides leaf decisions and lists them as Assumed, and the agent derives code
  identifiers from the glossary.
- `resolving-merge-conflicts` no longer exists upstream. The copy here stays.
- Upstream renamed `CONTEXT.md` to `GLOSSARY.md`. Projects use `GLOSSARY.md`.

## Update `tstack-skills` from upstream

`tstack-skills/skills-lock.json` gives the upstream commit and the SHA-256 of
each `SKILL.md`. Only two skills are vendored. `babysit-pr` asks for
`leaving-pr-comments` when it replies on a pull request. The other tstack
skills (`council`, `sol-loop`, `full-send`) are not installed:
`council-review` in `workflow-skills` takes their place.

## `workflow-skills`

These skills join the Matt Pocock skills into one flow:

- `council-review` reviews a spec or a branch with one reviewer each from
  Claude, Gemini and Codex. Each reviewer holds one seat (`SEATS.md`), the
  lead checks every finding against the source, and the budget is two rounds.
- `milestone` leads one spec from council review to shipped in a single
  ordinary thread. It asks the user at the build gate and the merge gate, with
  the question tool, so the questions reach a phone.
- `merge-brief` prepares the merge decision for a user who does not read
  code: one screen of text, and screenshots, a recording or before-and-after
  output sized to the change.
- `ship` runs after the user approves a pull request: merge, close issues,
  delete branches, deploy, and report what is next.
- `whats-next` reports what needs the user, what agents can start, and what
  is in flight.
- `project-setup` brings a repo up to the workflow in one pull request: agent
  instructions, glossary, architecture page, one check script, CI, a verify
  skill and `t3.json`. The checks fail on duplicate code, dead code and broken
  import rules, and only report on size.

## Update `pstack-skills` from upstream

`pstack-skills/skills-lock.json` gives the upstream path and the SHA-256 of
each upstream `SKILL.md` at the time of import. Upstream keeps skills in
`pstack/skills/<skill>`, the same flat shape as this repo.

`create-verification-skill` and `maintain-verification-skill` are adapted
from upstream, which targets Cursor. Reapply these changes after copying a new
upstream version.

In `create-verification-skill`:

- Generated skills go in `<project-root>/.claude/skills/verify-<app>/`, not
  `.cursor/skills/`. A "Where the generated skill goes" section finds the
  project root with git and rules out user-level skills directories, because
  an agent can read a bare `.claude/skills/` path as relative to the
  installed skill in `~/.claude/skills`.
- Launch starts servers in the background, records PIDs, and waits with a
  time limit, because a foreground command blocks the agent's shell.
- The drive steps must run from a shell. They cannot depend on browser tools
  that only some sessions have.
- Step 4 asks a fresh subagent to run the generated skill cold.
- Step 5 tells the user to start a new session if `/verify-<app>` is missing.

In `maintain-verification-skill`:

- Step 0 looks for the target in `<project-root>/.claude/skills/verify-*/`
  and never in user-level skills directories.
- Step 2 runs the source readers as parallel `Explore` subagents, which
  cannot edit files, and reads the sources in turn when the Agent tool is
  missing.
- Step 6 says how to open the PR with `gh`, and to stop after the commit when
  there is no GitHub remote.
- Run notes go in the session's scratchpad directory when it has one.

Both skills have an `agents/openai.yaml` that turns off implicit invocation in
Codex, to match `disable-model-invocation: true`.

## `t3-workflows`

`milestone.ts` takes one spec from review to shipped in T3 Code. It asks the
user twice: before building, with the council's verdict on the spec, and
before merging, with the merge brief. Between the two it builds on a worktree,
runs the checks and the verify skill, runs `council-review`, opens the pull
request and waits for CI. After the merge it runs `ship` and an architecture
scan that files refactor tickets.

```sh
t3 workflow start milestone --key <short-name> \
  --input '{"project":"/abs/path/to/repo","spec":"<URL of the spec issue>"}'
```

The workflow's questions and threads show only in the desktop and web apps,
not on a phone. The `milestone` skill is the default for that reason, and the
standing rules name it. Use the workflow for a run you will watch from a desk.

Workflows are a Labs feature of T3 Code. Turn them on in Settings, Labs.
