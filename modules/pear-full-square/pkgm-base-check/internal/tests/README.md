# tests

A module's test page against its tests: what `test/README.md` says is tested is what is.

## The page

- **A section a file**: the page has a section a file of `test/` that declares tests, headed `## ` and the file's name in backticks.
- **Its entries**: in it each test of that file by its name, a `- ` entry; an entry may run on over indented lines.
- **A template name**: a name written as a template is a pattern: what is in `${...}` stands for any text.
- **A suite under several names**: a leading `${...}: ` may be left out, and such a test may have several entries, one for each name it runs under.

## Signature

- **checkTestPage**: `checkTestPage(mod)`: a module's folder, `[{ check, file, detail }]`.
- **What it finds**: the page not there, a file with no section, a section with no file, a test not listed, an entry that is no test.
- **testNames**: `testNames(text)`: the tests a file declares, `[{ name, pattern }]`, pattern a RegExp for a template name, else null.
- **pageSections**: `pageSections(text)`: a test page read, `{ [file]: [entry...] }`.

## Known issues

- **Known issue**: the test page rule still wants a section a test file, while each test file now has a folder and page of its own.
