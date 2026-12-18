# test/generic/info-in-situ/

The generic info test where the package is deployed: its pages in a running mrepo's info.

## Checks

- **Deployed**: run by `runtime run` in a running mrepo, with the info its runtime extracted.
- **Reached**: the package's README is reached from the top, with no problem in its pages.
- **Its code**: `mrepo-base-info`'s `validate/info-in-situ.test.js`, run by `run.js` here.
