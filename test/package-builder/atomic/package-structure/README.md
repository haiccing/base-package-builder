# test/package-builder/atomic/package-structure/

The package's structure tested: its files, its tests, what it provides, nothing ignored.

## Tests

- **structure**: the package checked against the structure every package has.
- **ignored**: no file in the package that git ignores.

## structure checks

- **Its files**: the files every package has are there.
- **Its tests**: a folder per package, its bags atomic and composite, each a folder with its page; an atomic bag's records, a composite's `members.json` naming existing bags.
- **Its pages**: a bag's page lists its tests, or its members.
- **Tests what it provides**: a package providing protocols, a program, hooks, a list or a `deploy.js` has at least one test in its own folder.
- **Its code**: `base-package-builder-test`'s `validate/structure.test.js`, `internal/structure`'s check, named by its `script` record.

## structure tests

- its structure: its files, its bags, its pages, a test of its own for what it provides

## ignored checks

- **Nothing ignored**: no file under the package's folder that git ignores, `git ls-files --others --ignored --exclude-standard`.
- **Allowed**: `modules/node_modules/`, where a `.gitignore` ignores it, ignored by design.
- **Its folder**: the package's, `HAICC_REPORT_FOLDER` when run from a bundle.
- **Skipped**: from a bundle not told, and outside a git tree.
- **Its code**: `pkgm-base-check`'s `validate/ignored.test.js`, named by its record, `script`'s file.

## ignored tests

- nothing in the package that git ignores, but modules/node_modules/
