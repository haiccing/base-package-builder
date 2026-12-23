# test/package-builder/atomic/dispatcher-units/

The package's dispatcher tested: the fixed `main.js` run on a stand-in package.

## Tests

- **dispatch**: the fixed `main.js` run on a stand-in package.

The stand-in package takes the package's `dispatcher/`, as its base
update gives it, and is assembled by the module's `assemble`, its
`main.js` copied there; its mapping written after, read by `main.js` at
run time. Run from the package's folder, as
the program and imported, and from its bundle, its include file written
again and bundled by the module's `bundlePackage`.

## dispatch tests

- the stand-in assembled: its main.js its dispatcher/main.js
- read at run time: the mapping from handlers/mapping/mapping.json, the old place not; an entry added after the assembly, found
- deploy.js answering 0: exit 0, its lines passed through, the folder made absolute, from the package's folder
- deploy.js answering 1, or anything else but 0: exit 1
- deploy.js throwing, or with no deploy export: its message the last line on standard error, exit 1
- no deploy.js: /deploy reserved, the line on standard error, exit 1, never handed to /run, --dry-run too
- no folder given: the usage on standard error, exit 1; --dry-run with deploy.js, as before
- the mapping: the entries of mapping.json and the reserved ones, each its build and runtime; bundle/ a dry run, the / forms after; not a dry run, refused
- bundle/test and the /test/<name> forms: mapped onto test/run-bag, a bag's report their answer
- HAICC_BUILD set: an entry whose build flag is false refused, named, exit 2; without it, run; a / form unchecked
- no such entry: refused, exit 2, its protocol the mapping's; one line, nothing on standard error
- the fallback, as before the handler mapping: anything else, none among it, /run, every argument run.js's; an entry's form with no entry refused; bundle/run and /run given no target
- a handler: called with its form, flags and args; the command line's exec, its entries on standard error
- the command line's exec: kept to --log, info by default, a step its time, a step that throws logged, an unknown level refused, the levels named; another member refused, named
- the one output structure: a message and its attachments; a throw not ok, exit 1, its message the error's; a dry run the entry
- bundle/deploy: the structure last, its steps on standard error; refused without deploy.js or a folder
- bundled: bare <bundle> /deploy <folder>, from the bundle
- imported: run() returns the structure, never throws for an entry, a test that cannot run its units neither, a target neither an entry nor a / form refused, an unknown / form thrown as before; no handler loaded until called; the caller's exec, its log and step kept
- dry-run: --dry-run passed on to every handler with the flags
- a documentation package: the same main.js, its mapping its bases' entries, the test protocol's among them; on the command line anything else nothing

## dispatch not here

- **The test run's tests**: the run, its report and `render`, `base-package-builder-test`'s own unit tests, `modules-units`.
