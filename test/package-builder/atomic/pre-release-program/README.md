# test/package-builder/atomic/pre-release-program/

The builder's program tested: a stand-in package pre-released and read back.

## Tests

- **program**: the program run as a process, a stand-in package pre-released, read back.

The program is started through the package's dispatcher, `main.js /run
pre-release`, as the package runs it in its floating instance, over a
root made for the test: its node_modules the package's own, two stand-in
packages, one whose own test passes and one whose own test fails,
pre-released into a sources folder of its own, the running platform the
host.

## program tests

- pre-release: built, its full composite run from its bundle, the report written and ok, its content the manifest entry's
- pre-release again: current, nothing run; --force: run again
- a failing unit: the report written, not ok, the unit said on stderr, exit 1
- no full composite: refused, the report written, not ok, the refusal said on stderr, exit 1
- a malformed record: refused by its assembly, named on stderr, no stack, nothing written, exit 2
- no tool, or one not its own: refused on stderr, exit 2

## program not here

Assembling, bundling and the dispatcher, each on its own: the module's
own tests, `base-package-builder`.
