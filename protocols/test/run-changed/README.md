# test/run-changed

The tests that a package's changed files call for run, its report the answer.

## Request

- **Form**: `test/run-changed <file>...`.

## Input

- **file**: a changed file, added, changed or removed, its path from the package's top.

## Output

- **What runs**: of `full`'s tests, every one that runs a file, as they are quick; of the carried modules' unit tests, those of each changed module and of each that uses it, directly or through another; of a test judged by an agent, the changed pages, and all of it where its record or an example of it changed; a test of any other handler, always.
- **Left out**: each unit, and each judged test's pages not judged, said, so the run is not read as a full one.
- **Its report**: a unit a test, as `test/run-bag`'s, written as `changed`.
