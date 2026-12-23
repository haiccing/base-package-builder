# test/package-builder/atomic/modules-units/

The modules the package carries tested, each by its own unit tests.

## Tests

- **units**: every module the package carries, each its own unit tests, by the `units` handler.

## units checks

- **Each module's tests**: its `test/*/*.test.js`, run from the module's folder in the package, against the package's copies, a unit a module.
- **Its handler**: `base-package-builder-test`'s `units`, its record's input `{}`; no `*.test.js` of its own.
