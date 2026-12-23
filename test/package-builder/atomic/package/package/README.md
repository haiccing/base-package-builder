# test/package-builder/atomic/package/package/

The package test: the package checked against the structure every package has.

## Checks

- **Its files**: the files every package has are there.
- **Its tests**: a folder per package, its bags and composites, a composite naming existing bags and tests.
- **Its pages**: a subject's page lists its tests, a test's page its tests' titles.
- **Tests what it provides**: a package providing protocols, a program, hooks, a list or a `deploy.js` has at least one test in its own folder.
- **Its code**: `pkgm-base-check`'s `validate/package.test.js`, run by `run.js` here.

## Tests

- its structure: its files, its bags and composites, its pages, a test of its own for what it provides
