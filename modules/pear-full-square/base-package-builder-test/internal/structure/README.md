# structure

Checks a package against the structure it is to have, its tests in bags, and that it tests what it provides.

## Signature

- **checkStructure**: `checkStructure(pkg)`: all of it; asynchronous.
- **pkg**: the package's folder.

## Returns

- **Problems**: `[{ check, detail }]`, `check` always `structure`; none expected.

## Rules

- **The old check's rules kept**: every rule of `pkgm-base-check`'s `internal/package` holds here, the test layout's apart, which the lines below replace.
- **Files**: `README.md`, `LICENSE`, `package.json` with its `description`, `license`, `type` `module` and `modules`, a list; its `principal`, where there, a list of modules it carries.
- **Test reports**: the folder `test-reports/` with its README.
- **One layout**: `test/<family>/atomic/<bag>/` and `test/<family>/composite/<bag>/`, each family with both folders, `test/bags.json` the generated index, a family its repository's name without `base-`; the old layouts refused: a test's folder with a `run.js`, `test/<family>/composite/<name>.json`, `test/generic/`, `test/specific/`, a set file in `test/`, a `*.test.js` directly in `test/<x>/`.
- **A bag's page**: each bag a folder with its `README.md`, an atomic bag's listing each of its records, a composite's each of its members, and nothing that is not there.
- **An atomic bag's records**: each `<test>.json` with its `handler` and `input`, `{}` where it takes none; a `script` record's file there; a bag with no record refused.
- **A test's titles**: a `script` record's, read from its file, listed on its bag's page under `## <test> tests`; another handler's test listed by its `## Tests` line alone.
- **What a bag holds besides**: a `script` record's file and `examples/`, its one subfolder.
- **The package template**: asked for no test of its own, its own family's folder unchecked.
- **An old pin**: `package.json`'s `template` left alone.
- **A composite's members**: its `members.json`, `{ "bags" }`, at least one, each name a bag in some family.
- **Its protocols read**: those of its own protocol folders, declared owned under `protocols/`, and of its `protocol.js`, its bases' folders not; a `protocol.js` that cannot be loaded reported.
- **What it provides, tested**: a package that provides protocols, a program, hooks, a list or a `deploy.js` has at least one test in its own folder.
- **A deployed test**: a package with a `deploy.js` has a test named `deployed`, in a bag of its own folder, deployed in an install of its own.
- **Nothing of its own**: a package providing nothing of its own needs no folder of its own.

## Known issues

- **Known issue**: a `package.json` that cannot be read makes the check throw instead of reporting it, as the old check does.
