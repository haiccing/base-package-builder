# test/package-builder/atomic/modules/modules/

The modules test: every module the package carries, tested by its own tests.

## Checks

- **Each module's tests**: run from the module's folder in the package, against the package's copies, a unit a module, `bundle/test modules/<org>/<module>`.
- **What it runs**: the carried modules' own tests, through the package's dispatcher; no `*.test.js` of its own.

## Tests

- each carried module's own tests, its `test/*/*.test.js`, a unit a module
