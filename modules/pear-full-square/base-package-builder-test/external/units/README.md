# units

A test's handler: each module the package carries run by its own unit tests, a unit a module.

## Function

- **Form**: `units(exec, { input, uri, args, flags })`, `uri` the record's path, `input` a record's, where it is a test's handler.
- **Its input**: `{}`; the modules the package carries, each its `test/*/*.test.js` loaded one after another, a process a module.
- **A unit a module**: named `<record's path>/<org>/<module>`.

## Boundary

- **Checked once**: the package's `modules/` a folder; refused otherwise.

## Dry run

- **Nothing run**: the units it would run, said.
