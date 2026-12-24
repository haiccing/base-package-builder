# test/package-builder/atomic/mrepo-instance/

The package as a running mrepo holds it: linked, its bundle and its layers there.

## Tests

- **instance**: the package as a running mrepo holds it, skipped without one.

## instance checks

- **In the manifest**: the package is in the mrepo's manifest, its bundle the one named there.
- **Its layers**: the package's layers exist in the mrepo.
- **Skipped**: without a running mrepo.
- **Its code**: `pkgm-base-check`'s `validate/mrepo-in-situ.test.js`, named by its record, `script`'s file.

## instance tests

- in the mrepo: linked, its bundle as the manifest names it, its layers there

## Known issues

- **Known issue**: dormant.
