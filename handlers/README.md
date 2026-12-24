# handlers/

A structural component, the builder's: a package's actions joined to their handlers.

## Links

- [mapping](mapping/): This package's handler mapping, generated at assembly from its actions' records.

## Mapping

- **An action's folder**: a folder of `protocols/`, two levels deep or more, with no folder below it, its path from `protocols/` the key `<protocol>/<action>`, so a protocol may have several levels.
- **Mapped onto**: an action whose record names another action's handler, answered as that one is.
- **An action's record**: `protocols/<protocol>/<action>/action.json`, beside its page, in the protocol's folder its owner declares owned.
- **A record's fields**: handler, `build`, `runtime`, input variant and output variant.
- **The handler**: `<org>/<module>/<function>`, a function the module exports by its own name.
- **A re-export**: counted where it keeps the name, `export { a } from`; a renamed one, or `export *`, not, as the check reads the names from the text.
- **build**: the action runs standalone from the bundle.
- **runtime**: the action is in the runtime's mapping.
- **A generated entry**: the record's fields, its protocol and its action from its folder's path.
- **The mapping generated**: `mapping/mapping.json`, an entry per record, keyed on `<protocol>/<action>`, written by `package/assemble` from every protocol folder the package has, its own and its bases', never by hand.

## See also

- [handler-mapping](../howto/package-builder/handler-mapping/): A package declaring its actions: a record each, the mapping generated from them, requested as `<protocol>/<action>`.
