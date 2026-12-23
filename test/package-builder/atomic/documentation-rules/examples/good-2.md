# report

The proof that a package's tests were run and passed.

## Report

- **`test-reports/<name>/<name>.json` and `<name>.md`**: the last run of a bag, its units and their tests, the `.md` the same for a reader.
- **From brittle's summary**: each unit's counts as its own run gives them, so the report says what ran, not what was meant to.
- **Its `content`**: the package's content it certifies, so a release can tell a current report from a stale one.
- **Into `HAICC_REPORT_FOLDER`**: from the bundle, so a released package's report lands where its caller reads it.
- **`--dry-run`**: the units said, nothing run, nothing written.
