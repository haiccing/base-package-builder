# test/package-builder/atomic/package/ignored/

The ignored-files test: no file in the package that git ignores.

## Checks

- **Nothing ignored**: no file under the package's folder that git ignores, `git ls-files --others --ignored --exclude-standard`.
- **Allowed**: `modules/node_modules/`, where a `.gitignore` ignores it, ignored by design.
- **Its folder**: the package's, `HAICC_REPORT_FOLDER` when run from a bundle.
- **Skipped**: from a bundle not told, and outside a git tree.
- **Its code**: `pkgm-base-check`'s `validate/ignored.test.js`, run by `run.js` here.

## Tests

- nothing in the package that git ignores, but modules/node_modules/
