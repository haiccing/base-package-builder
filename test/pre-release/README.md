# test/pre-release/

The package's own test: its program run as a process, a stand-in package pre-released, read back.

The program is started through the package's dispatcher, `main.js /run
pre-release`, as the package runs it in its floating instance, over a
root made for the test: its node_modules the package's own, two stand-in
packages, one whose own test passes and one whose own test fails,
pre-released into a sources folder of its own, the running platform the
host.

## What it checks

- **Written**: exit 0, one line; its full set run from its bundle, the
  report passed, its content the manifest entry's, the report to read
  beside it.
- **Again**: current, nothing run; `--force`, run again.
- **A failing unit**: the report written, not passed, the unit said on
  stderr, exit 1.
- **Its full set refused**: the report written, not passed, the
  refusal said on stderr, exit 1.
- **A malformed record**: refused by its assembly, the record and what
  is wrong a line on stderr, nothing written, exit 2.
- **No tool, or one not its own**: refused on stderr, exit 2.

## Not here

Assembling, bundling, the dispatcher and the generic tests, each on its
own: the module's own tests, `base-package-builder`.
