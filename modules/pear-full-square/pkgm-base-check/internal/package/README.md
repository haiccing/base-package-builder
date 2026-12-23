# package

Checks a package against the structure it is to have, and that it tests what it provides.

## Provides

- **Tested**: a package that provides something and has no test of its own for it does not pass.
- **The reminder**: comes from the check, not from memory.

## Signature

- **checkOwn**: `checkOwn(pkg)`: all of it; asynchronous.
- **provides**: `provides(pkg)`: what the package provides, read from its files; asynchronous, its `protocol.js` imported.
- **checkFiles**: `checkFiles(pkg)`: its README, its LICENSE, its `package.json`.
- **checkLayout**: `checkLayout(pkg)`: its folders, `test/<family>/` each with `atomic/` and `composite/`, no old layout.
- **checkComposites**: `checkComposites(pkg)`: each composite, its description, its names existing bags and tests.
- **checkPages**: `checkPages(pkg)`: each subject's page and each test's page against its tests.
- **checkTests**: `checkTests(pkg, what)`: its own folder's tests for what it provides.
- **pkg, what**: `pkg` is the package's folder; `what` is what `provides` returned.

## Returns

- **Problems**: `[{ check, detail }]`, `check` always `package`; none expected.
- **provides**: `{ template, docs, protocols, run, deploy, hooks, list, modules }`.
- **protocols**: the names its `protocol.js` configures, `null` when it could not be loaded.
- **The others**: whether it is the package template, a documentation package, has a `run.js`, has a `deploy.js`, providing `deploy` and unpacking itself, brings hooks, lists the packages of an mrepo of its own, and carries modules.

## Rules

- **Files**: `README.md`, `LICENSE`, `package.json` with its `description`, `license`, `type` `module` and `modules`, a list.
- **Test reports**: the folder `test-reports/` with its README, where its test report goes.
- **No pin**: `package.json`'s `template` asked of none; an old one left alone, dropped at its package's next task.
- **One layout**: `test/<family>/atomic/<subject>/<test>/` and `test/<family>/composite/<name>.json`, a family its repository's name without `base-`; `test/generic/`, `test/specific/`, a test in `test/` itself and `test/<set>.json` refused.
- **Composites**: each with a description and its tests, every name a bag `<family>/<subject>` or a test `<family>/<subject>/<test>` that exists.
- **Every test has its folder**: with its `run.js` and its `README.md`.
- **A subject's page**: its `README.md` lists each of its tests, a line each; a subject folder with no test refused.
- **A test's page**: its `README.md` lists its tests' titles, a line each, the titles the `*.test.js` its `run.js` runs declares (`internal/tests`, `testNames`), a carried module's where its code is one; a test whose `run.js` runs no `*.test.js` checked for a page with its tests listed.
- **What it provides, tested**: a package that provides protocols, a program, hooks, a list or a `deploy.js` has at least one test in its own folder.
- **A deployed test**: a package with a `deploy.js` provides `deploy`, and has a test named `deployed`, in any subject of its own folder, deployed in an install of its own: its deploy test.
- **Nothing of its own**: a package providing nothing of its own needs no folder of its own.
- **The template itself**: asked for no test of its own.

## Also exported

- **familyOf**: `familyOf(pkg)`: its family, its `package.json`'s `name` without `base-`.
- **bagsOf**: `bagsOf(pkg)`: every package folder's bags, `[{ uri, folder }]`.
- **testsOf**: `testsOf(pkg)`: every package folder's tests, `[{ uri, folder }]`.
- **compositesOf**: `compositesOf(pkg)`: every package folder's composites, `[{ name, family, tests }]`.
- **folderOf**: `folderOf(pkg, uri)`: a test's or a bag's folder, by its URI.
- **TEMPLATE**: the package template's name.

## Known issues

- **Known issue**: while one composite's form is wrong, another's unknown name is not said, the package refused all the same.
- **Known issue**: a malformed composite in the template's own folder makes the check throw instead of reporting it.
