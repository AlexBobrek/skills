# Seats

Paste one section, in full, into the brief of the seat it names.

## Spec (code subject)

Does the code do what the spec and tickets asked?

- Read the spec issue, every ticket the branch implements, and the prototype the spec names, if any.
- Check each acceptance criterion against the code and its tests. Name each one that is missing, partial or wrong.
- Name behaviour the diff adds that no ticket asked for.
- For a user interface, compare the pages against the selected prototype and name each difference.
- Check that every term in user-facing text and in the docs matches `GLOSSARY.md`.

## Architecture and standards (code subject)

Does the change keep the codebase organized, or does it add bulk?

Load the `codebase-design` skill first and judge by its principles: deep modules, the deletion test, and the interface as the test surface. Then read `ARCHITECTURE.md`, `GLOSSARY.md`, `docs/adr/` and the repo's coding standards files. Read the modules the diff touches and their neighbours, not only the diff.

- **Duplication.** New code that repeats logic the repo already has. Name the existing function or module.
- **Shallow modules.** A new module whose interface is nearly as large as its implementation. Apply the deletion test: would deleting it concentrate complexity, or only move it?
- **Splitting without a seam.** Code cut into several files or functions that know about each other, so that callers now learn more. That makes modules shallower. Name the deep module the code should have been instead.
- **Module plan.** Where the code departs from the module plan in the spec, or from the dependency directions in `ARCHITECTURE.md`.
- **Dead code.** Code the change made unreachable and left in place, and flags, options or parameters nothing uses.
- **Growth.** Lines added out of proportion to what the spec asked for. Name what could be deleted or folded together. If the repo's checks print a size report, use it to decide where to look. Size alone is never a finding: a long file can be a deep module.
- **Smells.** The lead pastes the smell baseline from the `code-review` skill below this line. Apply it, and apply any documented standard the code breaks.
- **Decisions.** Do not reopen a choice an ADR records, unless the diff shows real friction from it.

## Bugs (code subject)

Is the code correct?

- Follow each changed code path with real inputs. Look for wrong results, broken callers, unhandled errors, bad state after a failure, and races.
- Give the most attention to money, dates and time zones, data migrations, and anything that writes to a real database or an external service.
- Check that each new test can fail: name any test that would still pass with the change reverted.
- Skip style, unless it hides a bug.

## Testability (spec subject)

Can an agent build this spec and prove it works without asking the user anything?

- Each acceptance criterion states an observable result that a command, a test or a browser check can confirm. Name each one that does not.
- Name each place where two reasonable builders would build different things.
- Name each term that is missing from `GLOSSARY.md` or used with a second meaning.
- Each ticket is a vertical slice that fits one fresh context window, and its blocking edges are right. Name tickets that can run in parallel but are chained, and tickets that touch the same files but are not.
- For a user interface, the spec names the selected prototype and says which parts of it are binding.
- The spec says how the project's verify skill will exercise the new behaviour.

## Architecture (spec subject)

Is the module plan the smallest sound way to build this?

Load the `codebase-design` skill first and judge by its principles. Then read `ARCHITECTURE.md`, `GLOSSARY.md`, `docs/adr/` and the modules the plan names.

- For each new behaviour, name the existing module that should take it. Challenge every new module: what does the repo already have that could do this?
- Name what the feature makes obsolete and whether the plan deletes it.
- Check the plan against the dependency directions in `ARCHITECTURE.md` and against the ADRs.
- Name each interface the plan widens, and a narrower alternative when you see one.
- Prefer a plan that deepens an existing module over one that adds a module beside it.
- If the spec has no module plan, that is a blocker.
