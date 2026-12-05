#!/usr/bin/env python3
"""Print what this branch did to the size of the code. Never fails.

    scripts/size_report.py [--base origin/main] DIR [DIR ...]

Reviewers read this as input. It is not a verdict: a long file can be a deep
module, and a short diff can still be badly placed. It lists the source files
under the given directories that are new or that grew since the merge base
with the base branch, with lines before and after, and the total.
"""

from __future__ import annotations

import argparse
import subprocess
from pathlib import Path

SUFFIXES = (".py", ".ts", ".tsx", ".js", ".jsx", ".go", ".rs", ".swift", ".kt", ".java", ".rb")


def git(root: Path, *args: str) -> str:
    result = subprocess.run(["git", *args], cwd=root, capture_output=True, text=True)
    return result.stdout if result.returncode == 0 else ""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base", default="origin/main")
    parser.add_argument("dirs", nargs="+")
    args = parser.parse_args()

    root = Path(git(Path.cwd(), "rev-parse", "--show-toplevel").strip() or ".")
    base = git(root, "merge-base", "HEAD", args.base).strip()
    if not base:
        print(f"size report: no merge base with {args.base}, nothing to compare")
        return 0

    rows = []
    for line in git(root, "diff", "--numstat", base, "--", *args.dirs).splitlines():
        added, deleted, name = line.split("\t")
        path = root / name
        if added == "-" or not name.endswith(SUFFIXES) or not path.exists():
            continue
        with path.open("rb") as handle:
            after = sum(1 for _ in handle)
        before = after - int(added) + int(deleted)
        if after > before:
            rows.append((after - before, before, after, name))

    if not rows:
        print(f"No source file grew since {base[:7]}.")
        return 0
    print(f"Files that grew since {base[:7]}:")
    for growth, before, after, name in sorted(rows, reverse=True):
        label = "new" if before == 0 else f"{before} -> {after}"
        print(f"  +{growth:<5} {name} ({label})")
    print(f"  total growth in these files: +{sum(row[0] for row in rows)} lines")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:  # A report must never fail a build.
        print(f"size report: skipped ({error})")
        raise SystemExit(0)
