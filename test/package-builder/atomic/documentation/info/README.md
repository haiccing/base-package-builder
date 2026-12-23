# test/package-builder/atomic/documentation/info/

The info test: the package's pages, reached by their menus, checked against the README rules.

## Checks

- **Extracted**: the info is extracted from the package's own files, as a runtime would.
- **Reached**: every README is reached from the top through the menus.
- **The rules**: each page's one-liner, summary, sections and menu are checked.
- **Its code**: `mrepo-base-info`'s `validate/info.test.js`, run by `run.js` here.

## Tests

- its info: every page reached by its menus, none against the rules
