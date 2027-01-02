# base-package-builder-test

The builder's tests as data: the test protocol's handlers, a bag of records run by request, a report its answer.

## Links

- [external](external/): The test protocol's handlers and the handlers a test's record names.
- [lib](lib/): The test run's code, shared by the module's handlers: the run and its report.
- [internal](internal/): The module's own checks and readers, used by its handlers and the tests in its `validate/`, not actions.
- [validate](validate/): The tests every package carrying this module runs on itself.
- [test](test/): The tests of base-package-builder-test, a folder each.

## Tools

- **test/run**: the tests a path selects, run.
- **test/run-bag**: every bag of a name, run, across the families, `test/bags.json` its lookup.
- **test/run-changed**: the tests a list of changed files calls for, run.
- **script**: a record's file run in the unit's own process, its brittle summary its result.
- **by-agent**: a rule's request put to an agent, `claude -p`, a call a page, its verdict the result.
- **units**: each carried module's own unit tests, a unit a module.

## The run

- **Read where it runs**: the records, `test/bags.json` and the tests' files from the package's folder, or from the bundle's own files when run from it.
- **A unit its own process**: started as `<program> /test/<record path>`, the program a `main.js`, the package's or, from a bundle, its floating instance's, which calls `unit` there, the record's handler run in it; `units`' each module as `/test/<record path>/<org>/<module>`, the modules read from the package's `modules/`.
- **A unit's form told apart**: a record path holds `/atomic/`, a bag's name no `/`.
- **A test a unit**: each record run by the handler it names, with its input; `units` a unit a carried module, named `<record's path>/<org>/<module>`.
- **What changed**: `full`'s `script` tests all, a changed module's unit tests and those of the modules importing it, the changed pages judged; what is left out said.
- **A composite resolved**: its `members.json` names bags, each resolved by name, down to the atomic ones, each test once.
- **Every failure reported**: a failing test, a unit where no test ran, a unit with no assert, a thrown error and a name that does not exist.
- **A dormant bag not run**: one whose page the dormant mark covers (`internal/pages/`), by name, by path or in a composite: said, in no count.
- **Nothing left to run**: a composite, a bag or a path all dormant passes, its answer saying that nothing was run.
- **A skipped test not a failure**: brittle's `# SKIP` on its line.
- **A development report without content**: a run from the package has no bundle, so its report carries no `content`, its readable report no Content row.

## The report

- **Its form**: `test-reports/<name>/<name>.json`, each unit its tests and asserts, and `<name>.md` to read, rendered by `render`.
- **By where it starts**: from the package, written only on failure; from the bundle, always, into `HAICC_REPORT_FOLDER`, with `HAICC_REPORT_CONTENT`.
- **The known issues in it**: those within the package (`internal/known-issues/`), by page, passed or failed; a run that writes no report says them in its answer.
- **A failed run's answer**: not ok, its failure lines its message, its report attached; a throw only for what stops the run itself.
- **Cleared first**: the name's report removed before the run.
- **The run the one writer**: the tests, each its own process, write nothing.
- **A bundle run not told**: from the bundle without `HAICC_REPORT_FOLDER`, nothing written, its report in its answer.
- **Its footer by content**: the pre-release's with `content`, a development run's without.

## The pages

- **The package's own**: its pages read from its files, `internal/pages/`, apart from the info, which a running mrepo extracts from packages into a structure of its own.
- **One reader**: the page check, the dormant mark, the known issues and `by-agent` read a page through it.

## By an agent

- **A rule judged by an agent**: the `by-agent` handler, its page saying the input, the examples, the verdicts, the override and the skip.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, on stand-in packages made by `test/stand-in.js`.
- **Without a package written**: `test/files-from.js`, a package's files from a list of paths and texts, as the run reads them, for a test of what only reads.

## Known issues

- **Known issue**: `lib/run.js` holds the files, the discovery, the TAP reading, the floating instance and the report in one file, and copies `main.js`'s `filesOf`.
- **Known issue**: `units` is told by its handler's name, not by a general way for a handler to fan out into units.
- **Known issue**: a package takes all its base's tests, not only those it needs.
- **Known issue**: a run by a path, `test/run <URI>`, writes its report into nested folders a bundle does not count as a report.
- **Known issue**: a name that does not exist and cannot name a folder, or in the `/test/<x>` form, gives only its answer.
- **Known issue**: an apostrophe in a test's title or message breaks the reading of a script's output.
