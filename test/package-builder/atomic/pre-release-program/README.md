# test/package-builder/atomic/pre-release-program/

The package's pre-release tested: a stand-in package pre-released through `package/test` and read back.

## Tests

- **program**: `package/test` run as a process, a stand-in package pre-released, read back.

## program checks

- **As a person runs it**: started through the package's own dispatcher, `main.js package/test`, in every package alike.
- **Over a root of its own**: its `node_modules` the package's, four stand-in packages: one whose own test passes, one whose own test fails, one without a `full` composite and one with a malformed record.
- **Into a folder of its own**: pre-released into a sources folder made for the test, the running platform the host.

## program tests

- pre-release: built, its full composite run from its bundle, the report written and ok, its content the manifest entry's
- pre-release again: current, nothing run; --force: run again
- a failing unit: the report written, not ok, the unit said, exit 1
- no full composite: no such bag, the report written, not ok, the answer said, exit 1
- a malformed record: refused by its assembly, named, no stack, nothing written, exit 1

## program not here

- **Each part on its own**: assembling, bundling and the dispatcher, the module's own tests, `base-package-builder`.
