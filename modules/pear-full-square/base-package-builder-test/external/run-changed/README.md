# run-changed

The handler of `test/run-changed`: the tests that a package's changed files call for, its report the answer.

## Function

- **Form**: `runChanged(exec, { args, flags })`.
- **Its args**: the changed files, each a path from the package's top.
- **From `full`**: its units are `full`'s, those not called for left out.
- **By the record's handler**: `script`, always run; `units`, the changed modules and those importing one by name, directly or through another; `by-agent`, the changed pages, its examples not judged again, or the whole test where its record or an example changed.
- **A module removed**: known by its folder's name, a module's the same as its package's.
- **Not called for**: no unit test by a third-party version or a base folder changed, those left out named, the full run's.
- **Another handler**: always run, what it reads not known.
- **Its report**: named `changed`, each unit as in `full`.

## Boundary

- **Checked once**: its input, as its form says; refused otherwise.

## Dry run

- **Nothing run**: each unit it would run and each it leaves out, said.
