# test/specific/handlers/

The package's own test of its handler mapping: its three records run through its own dispatcher.

`bundle/compare`, `package/diff` and `bundle/validate`, each run through
the package's `main.js`, imported in the test, with an `exec` of the
test's own, on fixture bundles it writes: a stand-in package carrying a
module, assembled from a stand-in root, bundled as its release,
a file of its own changed, bundled again as its build.

## What it checks

- **compare**: the same bundle twice, the same; its release against its
  build, the file changed named; a bundle missing, not ok.
- **diff**: the package against its release bundle, the file changed
  named; not released, said.
- **validate**: its build against its root, valid; a file of its module
  changed in the root, not ok, the difference named.
- **The answer**: the one output structure, the handler's first line
  logged at `info` through the caller's `exec`.

## Not here

Each handler on its own and the mapping's check: the module's own
tests, `base-package-builder`; the dispatcher's: `test/specific/dispatcher/`.
