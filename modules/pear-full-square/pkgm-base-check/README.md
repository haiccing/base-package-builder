# pkgm-base-check

The checks a package runs on itself: its code, the integrity of its mrepo side, and its own structure.

## Links

- [internal](internal/)
- [validate](validate/)
- [test](test/)

## Units

- **Its tests in the builder's bags**: `package-builder/code/code`, `package-builder/mrepo/mrepo`, `package-builder/package/package` and `package-builder/package/ignored`, in `build`; `package-builder/mrepo/mrepo-in-situ`, in `release`.
- **On itself**: each package runs them on itself; what is not yet run in a package: `pending`.

## Code rules

- **Structure**: a method directory, `external/<name>/` or `internal/<name>/`, has its `index.js` and its `README.md`.
- **Imports**: a relative import stays inside its module; another of the modules is imported by its name, never into its files.
- **Test helpers**: a test may share another module's test helpers by name, `<module>/test/<file>`.
- **No transient references**: nothing points at the `docs/` or `steps/` of the repository it was developed in.
- **Safe on Bare**: nothing that throws there, such as `delete process.env.<name>`, in tests too.
- **A test page that says what is tested**: a module's `test/README.md` has a section a file of `test/` that declares tests, and in it each test by its name, nothing else, `internal/tests`.

## The mrepo side

- **Structure**: every leaf of `mrepo/` has a valid `.layer.json`, with its mode and description; no README inside a layer.
- **Contributions**: a file in a folder without a `.layer.json` contributes to a layer another package defines.
- **Laid records**: a file in a runtime topic's folder, `mrepo/runtime/<folder>/` but `hooks/`, is a laid record: its topic a string, its offset null, its value's type in `headers.valueType`, a value.
- **No identity laid**: no package lays the identity, `mrepo/runtime/identity/`, made at deploy.
- **The packages**: listed by name.
- **Protocol**: every action its `protocol.js` configures has its function, and the other way round; each has its description and URIs.
- **A documented method**: every action is one: the function mounted is the one `external/<action>/` of a carried module exports.
- **Its README**: states its signature, what it returns, its errors, and its arguments where the config names any.
- **Carried**: no third-party module is carried that its record does not name: a name, a licence, where from, no version.
- **Omitted**: an omitted third-party module is only its stub.
- **In situ**: the package is in the mrepo's packages manifest, its bundle there is the one the manifest names, and the layers it brings or contributes to exist.

## The package

- **Files**: its README, its LICENSE, its `package.json`, the folder its test report goes in.
- **No pin**: none asked for, an old one left alone.
- **One layout**: a folder per package, `test/<family>/`, its repository's name without `base-`, holding `atomic/` and `composite/`; `test/generic/`, `test/specific/`, a test in `test/` itself and a set file refused.
- **Composites**: each `composite/<name>.json` with a description and its tests, naming existing bags and tests by URI.
- **A folder for every test**: each test a folder in its subject's folder, with its `run.js` and README; a subject with no test refused.
- **Its pages**: a subject's README lists its tests, a line each; a test's README its tests' titles, a line each, read from the `*.test.js` its `run.js` runs, or, running none, what it runs.
- **What it provides, tested**: a package providing protocols, a program, hooks, a list or a `deploy.js` has at least one test in its own folder; a package providing nothing of its own needs no folder of its own.
- **deployed**: a package with a `deploy.js`, it provides `deploy`, has a test named `deployed` in any subject of its own folder, deployed in an install of its own.
- **Nothing ignored**: no file in the package that git ignores, `modules/node_modules/` allowed where a `.gitignore` ignores it, by design; the `ignored` test (`validate/`).

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they cover**: packages, modules and test pages written for it, well formed and broken; the patterns and their how-tos.
- **Each test by its name**: in `test/`.

## Known issues

- **Known issue**: the test page rule still wants a section a test file, while each test file now has a folder and page of its own.
