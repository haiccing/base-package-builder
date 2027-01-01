# test-reports/

A structural component, the builder's: the proof of how the package's tests ran, its release's in full.

## Links

- [full](full/): The report of the package's `full` set, its last run, written by the pre-release, a folder the package declares owned.

## Reports

- **A folder per name run**: `test-reports/<name>/` holds the report of the last run of a bag, a folder the package declares owned; a run by path has its own, `test-reports/<URI>/`.
- **Empty in development**: development keeps the folder empty; a run from the package writes its report only when it fails, and removes it when the run passes.
- **Every failure in it**: a failing test, a unit where no test ran, a unit with no assert, a thrown error and a refused name; a skipped test not one, a dormant bag not among its units.
- **Without content in development**: a run from the package has no bundle, so its report carries no `content`, and `<name>.md` no Content row.
- **To read**: `<name>.md`, a sentence, an overview and a table of the units, written from the data, never by hand; its last sentence says who wrote it; with every bag dormant it says that nothing was run.
- **As data**: `<name>.json`, every unit with its tests, asserts and failures, `set` the name run, each `unit` a test by its record's path, a carried module's by `units` as `<record's path>/<org>/<module>`.
- **The known issues**: those within the package, by page, in both, a dormant part's among them; they fail nothing.
- **Without a report**: a run that writes none says the known issues in its answer.
- **Its content**: `content`, a hash of everything in the package's bundle but its test reports, what the report certifies.
- **Inside its bundle**: the content is the same before and after the report is added, so the report travels inside the bundle it proves.

## The data

- **package**: the package tested, `<org>/<package>`.
- **content**: the hash of the bundle it was run from; none in development.
- **bare**: the version of Bare it ran on.
- **date**: when the run ended, an ISO time.
- **set**: the name or the path run.
- **ok**: whether every unit passed.
- **units**: a list, a record each test run: its name `unit`, its `ok`, and the three below.
- **tests**, **asserts**: a unit's, each what passed and the total, `{ passed, total }`; `null` where it ended without a summary.
- **failures**: a unit's, a record each: `test`, its failed `asserts`, each `message`, `actual` and `expected`, and `died` where the test ended with no result.
- **Failures to read**: `<name>.md` and the answer say them in lines.
- **knownIssues**: a list, a record each known issue: `page` its page, or `package.json` for one in `pending`, `issue` its text.
- **No type**: plain JSON, no type declared: it is read by the pre-release and the release by these names, and by no typed value's reader.

## Pre-release

- **Written by the pre-release's run**: the package bundled, its `full` composite run from the bundle, the run writing the report, the package bundled again with it.
- **A release holds its report**: the report of its own pre-release.
- **Current**: nothing in the package changed, its content the same, nothing run again, the same release out.
- **Stale**: a report naming another content; the package changed since it was tested.
- **A failure in a release**: a release can hold a full report not passed, where only pages judged by an agent failed; its release notes say them.
- **A changed pre-release's elsewhere**: a run of what changed is no proof of the package, so the pre-release writes its report outside it; the last release's stays until the next full run.
- **Information without a rebuild**: `package.json`'s `status`, `pending` and `signoff` updated at any time, the report then stale, one of the content released required only at release.
