# lib/

The test run's code, shared by the module's handlers: the run and its report.

## Parts

- **run.js**: the run: the bags and records found where it runs, a name resolved by `test/bags.json`, the dormant bags left out, each unit started in its own process, its brittle output read into a summary, `summary`; `unit`, a unit's own process, its record's handler called there.
- **Its exports**: `filesOf`, the package's files where it runs; `modulesOf`, `testFilesOf`, `bagsOf`, `unitsOfName`, `unitsOfPath`, what a name or a path runs; `runUnits`, `refused`, `answerOf`, the run and its answer; `urlOf`, a file's URL there.
- **report.js**: a run's report rendered to read, its known issues in a table, `render`, and a failure's line, `failureLine`; moved from the dispatcher.
