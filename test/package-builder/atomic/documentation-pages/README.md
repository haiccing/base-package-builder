# test/package-builder/atomic/documentation-pages/

The package's own pages, reached by their menus, checked against the README rules.

## Tests

- **pages**: the package's pages, reached by their menus, checked against the README rules, a test a page.

## pages checks

- **Read as they are**: the pages of the package's own files, nothing extracted.
- **Reached**: every README is reached from the top through the menus.
- **The rules**: each page's one-liner, summary, sections, menu, included packages and See also are checked.
- **Links**: a menu links to the nearest pages below only; a See also link leads to a how-to that is there.
- **A test a page**: named `<its path>: none against the rules`, one of them listed below.
- **Dormant pages**: those the dormant mark covers are not judged.
- **Its code**: `base-package-builder-test`'s `validate/pages.test.js`, named by its record, `script`'s file.

## pages tests

- README.md: none against the rules
