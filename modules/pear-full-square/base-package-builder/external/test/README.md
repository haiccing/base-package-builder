# test

The handler of `package/test`: a package pre-released from its bundle, in full or what changed, its report written.

## Function

- **Form**: `test(exec, { args, flags })`.
- **Its script**: `package-test.js`, a program running it.
- **Its answer**: ok when every package passed; `{ ok: false, message }` when one did not or its run broke off, its lines the same.
- **Broken off**: the last full report is removed before a forced full run's package is bundled, a changed run's own before its package is, and each run's own report as it starts, so a run broken off leaves none passed.
- **A changed run**: with `--changed`, the package's files against its release's, as `package/diff` compares them, given to `test/run-changed`; the package not bundled again, its report not in it.
- **No release**: a package not in the folder given is run in full, said.

## Boundary

- **Checked once**: the package folder a package, the root a root, the release folder there, other than the one written to, a package it lists with its bundle there; refused otherwise.

## Dry run

- **Nothing written**: what it would write, said.
