# test/run-bag

Every bag of a name run, across the package's test folders, its report the answer.

## Request

- **Form**: `test/run-bag <name>`.

## Input

- **name**: a bag's name, found by `test/bags.json` in every family, atomic and composite alike.

## Output

- **Its report**: each test a unit, once, the run passed when every unit passed, a skipped test not a failure.
- **Written by the run**: `test-reports/<name>/<name>.json` and `<name>.md`, from the package on failure, from the bundle into `HAICC_REPORT_FOLDER`.
