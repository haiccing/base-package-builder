# test/run

The tests a path selects run, a bag or a test, its report the answer.

## Request

- **Form**: `test/run <URI>`.

## Input

- **URI**: a path under `test/`, `<family>/atomic/<bag>` a bag, `<family>/atomic/<bag>/<test>` a test; a composite run by its name, `test/run-bag`.

## Output

- **Its report**: each test a unit, the run passed when every unit passed, a skipped test not a failure.
- **Written by the run**: `test-reports/<URI>/`, as `test/run-bag`'s is.
- **Dormant bags**: not run, said; with nothing left, passed, nothing run said.
- **The known issues**: those within the package, by page, in the report, in the answer where none is written.
