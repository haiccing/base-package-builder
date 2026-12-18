# extract

Writes the mrepo's info layer from its linked packages' bundles, replacing what is there.

## Action

- **The linked packages**: each linked package, by its packages manifest's latest record, `/packages/manifest`, its packages in deploy order, has its bundle read.
- **What is read**: its READMEs, its `package.json`, its list and its third-party record.
- **The sources documented**: where its list documents the sources, `"documents": "sources"`, every other package the sources offer too, by `mrepo-base-request`'s `sourcesOf` and `available`.
- **Nothing placed**: a package the sources offer is read where the source has it, nothing of it placed.
- **Run by a hook**: where the help is extracted, `initialise`.
- **Run again**: it adds what is new and changes nothing else, idempotent.

## Signature

- **extractAction**: `extractAction(exec, { uri })`, requested as `info/extract`, at the mrepo itself.

## Returns

- **What it did**: said, a fact a line: `Extracted the info of <n> packages: <k> keywords, <p> pages.`
- **The sources' count**: `, <m> more documented from the sources` before the colon, where its list documents them.
- **Whether the layer changed**: `The info layer changed: <n> put, <n> removed.`, or `Nothing changed: the info layer as it was.`
- **Its problems**: `<n> problems in its pages: info/problems.json.`, or `No problems in its pages.`
- **Which files**: what the request changed, in its processing.

## What it writes

- **Each page once**: `packages/<org>/<package>/...` and `modules/<org>/<module>/...`, in the `info` layer.
- **Split on package**: each package's own index beside its pages, `packages/<org>/<package>/index.json`, its short keywords and their choices.
- **An index's entries**: `[{ page, section?, see?, oneliner, below, generated? }]`, `.` its README.
- **Kept apart**: a package's keywords are its own.
- **index.json**: the mrepo's own keywords: the top, each organisation, `modules`, `third-party`.
- **packages.json**: the packages, the contexts, `{ oneliner, own?, documented? }`.
- **keywords.json**: a short keyword and the packages that have it.
- **Pages made here**: `modules/README.md`, `third-party/README.md` and each organisation's page.
- **problems.json**: `[{ keyword?, page?, check, detail }]`.
- **.layer.json**: when the layer has none.

## Errors

- **Not the mrepo**: a URI that is not the mrepo itself.
- **No manifest**: the packages manifest's latest record does not read.

## Design

- **The top**: the last package of the manifest, the mrepo's own.
- **A page gone**: a page that was there and is no more is removed.
- **Problems**: counted and logged as a warning, they do not fail the request: an mrepo starts with its pages as they are.
