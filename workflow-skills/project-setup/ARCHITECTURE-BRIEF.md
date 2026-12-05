# Brief for the architecture page

Give this brief to a fresh subagent, with the repo path filled in.

```
Write one file: <repo>/ARCHITECTURE.md. Create or edit no other file.

Coding agents read this page before they add code, and review agents check
specs and diffs against it. Describe the code as it is today, from reading it.
Check real import statements before you state a dependency direction.

Load the codebase-design skill and use its vocabulary exactly: module,
interface, implementation, depth, seam, adapter. Use the terms in GLOSSARY.md
for the domain, written as the glossary writes them. Read docs/adr/ first.

Sections, in this order, about 100 to 150 lines in total:

1. What the system is: one paragraph, including the one object or path that
   every entry point goes through, if there is one.
2. Module map: a table of modules with each one's job, its interface (what
   callers use), and its size in lines. Group small files.
3. Dependency directions: rules a tool could check, such as "adapters never
   import interfaces". Under "Known exceptions", list every existing
   violation with file and line.
4. Where new code goes: for each common kind of change in this repo, the
   files to edit in order. Derive this from how recent features were built.
5. Seams: where behaviour can be swapped, with the number of adapters at each.
6. Known friction: at most six facts, with file names and line counts. No
   proposed designs.
7. Keeping this file current: a change that adds, removes or moves a module
   updates this file in the same pull request.

Write plain sentences with sentence-case headings. Link files with relative
links. Report the dependency rules, each exception, the friction items, and
anything you could not determine.
```
