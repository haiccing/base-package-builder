# test/package-builder/atomic/dispatcher-units/

The package's dispatcher tested: the fixed `main.js` run on a stand-in package.

## Tests

- **dispatch**: the fixed `main.js` run on a stand-in package.

## dispatch checks

- **A package as others have it**: a stand-in with the builder's `dispatcher/`, assembled, so what is tested is what every package runs.
- **Each way it is started**: from its folder, as a program and imported, and from its bundle.
- **Its set-up**: in the comments of its file, `dispatch.test.js`.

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
- no such action: answered so, not ok, not refused, exit 1, its protocol the mapping's; one line, nothing on standard error
- the fallback, as before the handler mapping: anything else, none among it, /run, every argument run.js's; an entry's form with no entry no such action; bundle/run and /run given no target
- no run.js: a name it has not, a bare word, an unknown / form, /run and bundle/run no such action, no name no action named; exit 1, from its folder and from its bundle
- a handler: called with its form, flags and args; the command line's exec, its entries on standard error
- the command line's exec: kept to --log, info by default, a step its time, a step that throws logged, an unknown level refused, the levels named; another member refused, named
- the one output structure: a message and its attachments; a throw not ok, exit 1, its message the error's; a dry run the entry
- bundle/deploy: the structure last, its steps on standard error; refused without deploy.js or a folder
- bundled: bare <bundle> /deploy <folder>, from the bundle
- imported: run() returns the structure, never throws for an entry, a test that cannot run its units neither, a target neither an entry nor a / form no such action, an unknown / form thrown as before; no handler loaded until called; the caller's exec, its log and step kept
- dry-run: --dry-run passed on to every handler with the flags
- a documentation package: the same main.js, its mapping its bases' entries, the test protocol's among them; on the command line anything else no such action

## dispatch not here

- **The test run's tests**: the run, its report and `render`, `base-package-builder-test`'s own unit tests, `modules-units`.
