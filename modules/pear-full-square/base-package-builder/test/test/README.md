# test/test/

The tests of `test`, the pre-release, its handler run in a process of its own.

`handler.js` runs it, so the unit lines of the runs it starts stay off the test's output.

## Tests

- **written**: its full composite run from its bundle, its report passed, its content the manifest entry's; its steps.
- **again**: current, nothing run; `--force`, written again.
- **a run not passed**: not ok, exit 1, its answer message as it is, a line each named by the package, logged at error; written, not passed.
- **broken off**: not ok, said; forced, no passed report left, in the package nor in its bundle.
- **a changed run**: what the changes since the release call for run, its report in the sources folder naming the bundle's content, the package's own left as it was, what was left out named; again, run again, its report never current; a full report current, nothing run, said `full`.
- **a changed run without a release**: run in full, said, its report in the package.
- **a dry run**: what it would do, said, nothing written.
- **its boundary**: not a package, not a root, none given, refused; a release folder not there, the one written to, or without the bundle it lists, refused; a mapping refused by its assembly, thrown, nothing written.
