# handlers/

A structural component, the builder's: a package's actions joined to their handlers.

## Links

- [mapping](mapping/): This package's handler mapping, owned by the package: its actions, each joined to its handler, in `mapping.json`.

## Mapping

- **The package's mapping**: in `mapping/`, a folder the package declares owned.
- **The file**: `mapping/mapping.json`, an entry per action, keyed on `<protocol>/<action>`.
- **An entry**: protocol, action, input variant, output variant, handler, `build` and `runtime`.
- **The handler**: `<org>/<module>/<function>`, a function the module exports.
- **build**: the action runs standalone from the bundle.
- **runtime**: the action is in the runtime's mapping.
