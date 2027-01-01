# test/

A structural component, the builder's: the package's tests, a folder per package, each its bags and its composites.

## Links

- [package-builder](package-builder/): The builder's tests, every package's from its base: its bags and its composites.
- [engineering-cpi](engineering-cpi/): The package's own tests: its bag and the composite that runs it with its base's.

## Layout

- **A folder per package**: `test/<family>/`, its repository's name without `base-`, the one folder a package owns here; a base's brought whole by its base update.
- **atomic/**: the atomic bags, a folder each, its page and its tests, a record each.
- **composite/**: the composite bags, a folder each, its page and `members.json`, the bags it runs by name.
- **bags.json**: every bag's name and its folders, across the families, generated at assembly, `test/run-bag`'s lookup: `{ "<name>": ["<family>/atomic/<name>", "<family>/composite/<name>"...] }`, paths under `test/`.
- **run.js**: the builder's runner, `test/run-bag` through the package's `main.js`, `build` by default.

## Names

- **A bag**: `<area>-<type>`, what it tests, never how, so suites build up by either half: `code-rules`.
- **The same name across families**: every bag of the name run by `test/run-bag <name>`, atomic and composite alike.
- **A test**: `<test>.json` in its bag, named for what it checks: `rules`.
- **By path**: `test/run <family>/atomic/<bag>[/<test>]`.

## A record

- **Its fields**: `handler`, `<org>/<module>/<function>`, and `input`, the handler's input, given in its form as `form.input`.
- **A local test**: `script`'s, its `input` `{ file }`, the file in its bag's folder or a carried module's.

## Pages

- **A bag's page**: its glossary, in `## Tests` its tests a line each, `- **<test>**: <what it tests>`, or its members in `## Members`; what each test checks and its titles below, `## <test> checks` and `## <test> tests`.
