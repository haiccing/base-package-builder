# pages

Reads a package's pages from its own files and checks them against the README rules.

## Functions

- **pagesOf(files)**: every page of the package, a folder's `README.md`, `modules/node_modules/` apart: its path, sorted.
- **readPage(text)**: a page read: `{ oneLiner, summary, sections, links, seeAlso, knownIssues, dormant }`, `links` and `seeAlso` its two sections' lines, each `{ name, to, oneLiner }`, `oneLiner` the first sentence of the page's first prose, `knownIssues` the text of each `- **Known issue**:` line, a heading or a line in a code block neither, `dormant` true with the mark on the page.
- **targetOf(page, to)**: the path of the page a link on a page leads to, there or not.
- **dormantAt(files, path)**: whether a page of the package, the path's own or one above it, has the dormant mark.
- **checkPages(files)**: every page checked: `[{ page, dormant, problems }]`, `problems` `[{ check, detail }]`, a dormant page's empty, not judged.

## Argument

- **files**: the package's files where the run reads them, `lib/run.js`'s `filesOf`.

## Rules

- **Whose**: the builder's `README.md`, READMEs, said there; the check a line names in brackets.
- **One-liner** (`oneliner`): there, one sentence ending in a full stop, at most 120 characters, no parentheses.
- **Summary** (`summary`): at most 100 words, a table's lines not counted.
- **Section titles** (`sections`): at most three words, no punctuation but an apostrophe or a hyphen within a word, or a file's name.
- **Self-contained** (`transient`): no reference to where it was made.
- **The menu** (`links`): `## Links` the first section; each link to one of the nearest pages below, a folder without a page passed over; none to an ancestor, none passing over a page, none to a page not there; no page linking below without a menu.
- **One form** (`links`, `see-also`): in these two sections a link is a line of its own, `- [<name>](<path>)`, its one-liner after a colon; one written any other way, or a second section of the name, a problem.
- **Code** (`links`, `report`): what stands in a code block or in inline code no link.
- **Reached** (`reached`): a menu leads to every page from `README.md`; one no menu leads to, said on its own page; a carried module without a page, on `modules/README.md`.
- **Included packages** (`included`): the package's list, `mrepo/packages/.layer.json`, but itself, in deploy order; a list that cannot be read, said, both on `README.md`.
- **See also** (`see-also`): the last section, each link to a how-to (`howto/README.md`, Structure) that is there; none on a page under `modules/`.
- **No link to a report file** (`report`).

## Dormant

- **The mark**: a line `- **Known issue**: dormant.` on a page, covering it and every page below it.
- **Hands off**: a covered page not judged, neither passing nor failing; a link to it still checked, on the page that has it.
- **Woken**: the line deleted, its pages judged again.

## Known issues

- **Known issue**: `mrepo-base-info`'s extraction, dormant, keeps its own copy of the page rules as they were, jump links allowed, and its `validate/` page still says that every package runs `info.test.js` on itself, which the builder's tests no longer do.
- **Known issue**: a link in the reference form, `[name][ref]`, or a bare address is not seen, and a code block is read by any line starting with three backticks, so one fenced with `~~~`, or by a longer fence holding a shorter one, is misread.
