# test/package-builder/atomic/documentation/info-in-situ/

The info test where the package is deployed: its pages in a running mrepo's info.

## Checks

- **Deployed**: run by `runtime run` in a running mrepo, with the info its runtime extracted.
- **Reached**: the package's README is reached from the top, with no problem in its pages.
- **Skipped**: without a running mrepo.
- **Its code**: `mrepo-base-info`'s `validate/info-in-situ.test.js`, run by `run.js` here.

## Tests

- its info in the mrepo: reached, none against the rules
