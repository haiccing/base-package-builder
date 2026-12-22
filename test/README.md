# test/

A structural component, the builder's: the package's tests, a folder each.

## Links

- [generic](generic/): The generic tests, a folder each, the same in every package.
- [specific](specific/): The one-package tools' own tests: its program, its handlers and its dispatcher, run on stand-in packages.

## Tests

- **generic**: the tests every package has, the builder's.
- **specific**: the package's own, a folder it declares owned.
- **run.js**: the builder's generic runner, running a set through the package's `main.js`, its report written only when the set fails.

## Sets

- **validate**: `info`, `code`, `mrepo`, `package`, and every test in `specific/` but the in-situ ones.
- **validate-in-situ**: `info-in-situ`, `mrepo-in-situ`, and every `specific/` test named `<name>-in-situ`, run in a running mrepo.
- **full**: `validate`'s tests and `modules`.
- **Specific tests in no set**: the dispatcher finds each folder in `specific/`.
