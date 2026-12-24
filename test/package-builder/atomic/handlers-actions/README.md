# test/package-builder/atomic/handlers-actions/

The builder's actions tested through its dispatcher.

## Tests

- **actions**: the builder's actions run through its own dispatcher.

## actions checks

- **Through the mapping**: `bundle/compare`, `package/diff` and `bundle/validate` asked of the package's `main.js`, so its mapping and its handlers are tested together.
- **On a package that changed**: a stand-in's release and its later build, so there is something to tell apart.
- **Its set-up**: in the comments of its file, `actions.test.js`.

## actions tests

- the fixture: assembled, bundled as its release and as its build
- bundle/compare through the package's main.js: the same, and what differs
- package/diff through the package's main.js: the package against its release bundle, and not released
- bundle/validate through the package's main.js: valid against its root; a difference thrown, not ok, named

## actions not here

Each handler on its own and the mapping's check: the module's own
tests, `base-package-builder`; the dispatcher's: `dispatcher-units`' `dispatch`.
