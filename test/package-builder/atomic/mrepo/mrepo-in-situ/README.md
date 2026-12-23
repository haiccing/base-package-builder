# test/package-builder/atomic/mrepo/mrepo-in-situ/

The mrepo test where the package is deployed: the package as a running mrepo holds it.

## Checks

- **In the manifest**: the package is in the mrepo's manifest, its bundle the one named there.
- **Its layers**: the package's layers exist in the mrepo.
- **Skipped**: without a running mrepo.
- **Its code**: `pkgm-base-check`'s `validate/mrepo-in-situ.test.js`, run by `run.js` here.

## Tests

- in the mrepo: linked, its bundle as the manifest names it, its layers there
