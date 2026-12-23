# test/package-builder/atomic/handlers-actions/

The builder's actions tested through its dispatcher.

## Tests

- **actions**: the builder's actions run through its own dispatcher.

`bundle/compare`, `package/diff` and `bundle/validate`, each run through
the package's `main.js`, imported in the test, with an `exec` of the
test's own, on fixture bundles it writes: a stand-in package carrying a
module, assembled from a stand-in root, bundled as its release,
a file of its own changed, bundled again as its build.

## actions tests

- the fixture: assembled, bundled as its release and as its build
- bundle/compare through the package's main.js: the same, and what differs
- package/diff through the package's main.js: the package against its release bundle, and not released
- bundle/validate through the package's main.js: valid against its root; a difference thrown, not ok, named

## actions not here

Each handler on its own and the mapping's check: the module's own
tests, `base-package-builder`; the dispatcher's: `dispatcher-units`' `dispatch`.
