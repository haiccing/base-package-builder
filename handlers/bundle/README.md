# bundle/

The protocol bundle's records: the builder's actions on bundles and sources folders.

Each run standalone, `build` true, and not the platform's, `runtime`
false: `bare <bundle> bundle/<action> [args...]`. Each handler is the
builder module's method of the action's name.

## Records

| record | handler | input | output |
|---|---|---|---|
| `compare.json` | `pear-full-square/base-package-builder/compare` | `bundles` | `message` |
| `diff.json` | `pear-full-square/base-package-builder/diff` | `package` | `message` |
| `validate.json` | `pear-full-square/base-package-builder/validate` | `bundle` | `message` |
