# test/run/

The tests of `run`, `test/run <URI>`, and the run's report, on a stand-in package run as a package runs it.

## Tests

- **test/run <URI>**: a bag, each of its records a unit, its own process; a test by its record's path; its report attached, each unit by its record's path.
- **its report from the package**: a failing run writes test-reports/<URI>/, json and md, without content, md render of json; a passing one nothing, what was there removed.
- **every failure reported**: a failing test, a thrown error, a unit where no test ran, a unit with no assert; a skipped test not a failure.
- **a path that selects nothing refused, thrown, not ok; a dry run of it, no report written; a dry run its units, nothing run**.
- **from the bundle**: told HAICC_REPORT_FOLDER and HAICC_REPORT_CONTENT, a report always, with that content, cleared first; not told, nothing written, its report in its answer.
