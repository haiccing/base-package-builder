# test/generic/package/

The generic package test: the package checked against the structure every package has.

## Checks

- **Its files**: the files every package has are there.
- **Its sets**: its test sets name existing tests.
- **A folder a test**: every test is a folder of its own.
- **Tests what it provides**: each thing the package provides is tested.
- **Its code**: `pkgm-base-check`'s `validate/package.test.js`, run by `run.js` here.
