# test/specific/dispatcher/

The package's own test of its dispatcher: the fixed `main.js` run on a stand-in package, and its report's format.

The stand-in package takes the package's `dispatcher/`, as its base
update gives it, and is assembled by the module's `assemble`, its
`main.js` copied there; its mapping, tests and sets written after, each
read by `main.js` at run time. Run from the package's folder, as the
program and imported, and from its bundle, its include file written
again and bundled by the module's `bundlePackage`.

## What it checks

- **Read at run time**: the mapping from `handlers/mapping/mapping.json`, the old place not; an entry, a test and a set added after the assembly found, nothing assembled again.
- **deploy.js**: answering 0, exit 0, its lines passed through, the folder made absolute, from the package's folder; anything else but 0, exit 1; a throw or no `deploy` export, its message last on standard error, exit 1; none, `/deploy` reserved, never handed to `/run`; no folder, the usage.
- **The mapping**: its entries and the reserved ones, each its `build` and `runtime`; `bundle/` a dry run, the `/` forms after; not a dry run, refused.
- **In situ**: no entry for a unit whose name ends `-in-situ`, nor for a set naming one; their `/` forms run.
- **HAICC_BUILD set**: an entry whose `build` is false refused, exit 2; without it, run; a `/` form unchecked.
- **No such entry**: refused, exit 2, one line, nothing on standard error.
- **The fallback**: anything else, `/run`, every argument `run.js`'s; `bundle/run` and `/run` given no target.
- **A handler**: called with its form, flags and args; the command line's exec, kept to `--log`, a step its time, another member refused.
- **The one output structure**: a message and its attachments; a throw not ok, exit 1; a dry run the entry.
- **A test entry**: its units each its own process, their lines on standard error, its report attached, its names in the form called; a carried module's tests in folders.
- **Its test run the one writer**: from the package a failing set writes `test-reports/<set>/`, without content, `<set>.md` render of `<set>.json`; cleared first; a passing set nothing; every failure reported; a single unit alone.
- **From the bundle**: told `HAICC_REPORT_FOLDER` and `HAICC_REPORT_CONTENT`, a report always, with that content, its set's report cleared first; not told, nothing written, its report in its answer.
- **bundle/deploy**: the structure last, its steps on standard error; refused without `deploy.js` or a folder.
- **Bundled**: `bare <bundle> /deploy <folder>`, from the bundle, `run.js` not run.
- **Imported**: `run()` returns the structure, never throws for an entry; no handler loaded until called; the caller's exec kept; `--dry-run` passed on with the flags.
- **A documentation package**: the same `main.js`, its mapping empty, its tests its entries.
- **The split layout**: the generic tests in `test/generic/`, its own in `test/specific/`, `validate` and `full` taking its own, one in situ `validate-in-situ`.
- **render**: its footer and its Content row read from content.
- **summary**: each failure a record, its test and its failed asserts with their values; a test that died keeps its failed asserts.
