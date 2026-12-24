# known-issues

Collects the known issues within a package, for a run's report.

## Function

- **knownIssuesOf(files)**: `[{ page, issue }]`, `package.json`'s first, then by page in path order, each in its own order; a page read by `internal/pages/`.

## Boundary

- **`pending` a list of texts**: anything else refused, naming `package.json`, before a run clears its old report.

## Argument

- **files**: the package's files where the run reads them, `lib/run.js`'s `filesOf`.

## What is collected

- **A page's**: each line `- **Known issue**: <issue>` on a page of the package, outside a code block, `page` its path.
- **The package's**: each text of `package.json`'s `pending`, `page` `package.json`.
- **Dormant as any other**: a dormant part's mark is the issue `dormant.` of the page that has it, one entry for all it covers; the known issues on the pages it covers collected too.
- **Not a module's**: the pages under `modules/` are left out, a module's known issues its own.
