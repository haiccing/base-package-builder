# test/run/

The tests of `run`, `test/run <URI>`, and the run's report, on a stand-in package run as a package runs it.

## Tests

- **test/run <URI>**: a bag, each of its records a unit, its own process; a test by its record's path; its report attached, each unit by its record's path.
- **its report from the package**: a failing run writes test-reports/<URI>/, json and md, without content, md render of json; a passing one nothing, what was there removed.
- **every failure reported**: a failing test, a thrown error, a unit where no test ran, a unit with no assert; a skipped test not a failure.
- **a path that selects nothing: no such bag or test, thrown, not ok; none given, refused; a dry run of it, no report written; a dry run its units, nothing run**.
- **a dry run, beneath each record's units what its handler answers to one**: once a record; another module's handler not called, said, a refusal its answer; from the bundle the same.
- **a pending not a list of texts**: a run refused, `package.json` named, the report there kept; the answer for a name that does not exist kept, the file said after it.
- **dormant**: a bag marked, or below a page marked, not run, by its path and by a test's, its failing test failing nothing, said, in no count; one with another known issue run; run again once the mark is gone; a dry run saying it left out, the known issues not said.
- **dormant in a composite**: the run passing with a dormant bag left out; all dormant, or the composite itself, passing with nothing run, said.
- **the known issues**: in the report a failing run writes, json and md, not in its answer; in the answer of a run that writes none.
- **dormant from the bundle**: the bundle carrying the pages the mark is read from, the bag left out there, the known issues in its report, an all dormant run's md saying nothing was run.
- **from the bundle**: told HAICC_REPORT_FOLDER and HAICC_REPORT_CONTENT, a report always, with that content, cleared first; not told, nothing written, its report in its answer.
