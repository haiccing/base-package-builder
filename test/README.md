# test/

A structural component, the builder's: the package's tests, a folder per package, each its bags and its composites.

## Links

- [package-builder](package-builder/): The builder's tests, every package's from its base: its bags and its composites.

## Layout

- **A folder per package**: `test/<family>/`, its repository's name without `base-`, the one folder a package owns here; a base's brought whole by its base update.
- **atomic/**: the bags, a folder a subject, what is tested, a folder a test within it.
- **composite/**: the composites, a file each, `<name>.json`, a union of bags and tests named by URI.
- **run.js**: the builder's runner, running a name or a URI through the package's `main.js`, `build` by default.

## Names

- **A test**: `<family>/<subject>/<test>`, `package-builder/code/code`.
- **A bag**: `<family>/<subject>`, its tests.
- **A composite**: run by its name, `bundle/test full`, its form `package-builder/composite/`'s.

## Pages

- **A subject's page**: its glossary, in `## Tests` its tests a line each, `- **<test>**: <what it tests>`.
- **A test's page**: in `## Tests` its tests' titles a line each, `- <title>`, as its `*.test.js` names them, a carried module's where its code is one; a test whose `run.js` runs no `*.test.js`, what it runs, a line each.
