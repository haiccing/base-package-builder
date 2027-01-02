# howto/

How each pattern of the base family is implemented: a how-to a pattern, its steps as typed commands.

A pattern done for the first time gets a how-to, from its proof of
concept, before the implementation, naming it (`Pattern: <name>`).

## Links

- [package-builder](package-builder/): The builder's how-tos, a folder each: how each pattern of a package is implemented.

## Structure

- **A folder a package**: `howto/<package>/<name>/`, `<package>` the name of the package that creates it without `base-`, as a test's family.
- **Owned**: a package adds its own folder and declares it owned, its base's beside it.
- **A how-to**: a folder below `howto/` with its page and no page below it; where it can be run, its script beside the page, `steps.haicc`.
- **Standalone**: it says what can be done and how, and names no page it belongs to; the pages whose reader needs it link to it, their `## See also`, placed by `package/see-also`.

## Written where

Not in an install: where the packages are built, a place of the moment
the packages do not name; ask whoever runs the install. How work is
done there: `hdlc`. The how-tos run its tools (`base-package-builder`'s
`package/test`, and `tools/release.js`, run with `tools/bare`); its
build writes a sources folder, what an install links (`haicc sources
link <folder>`).

## Known issues

- **Known issue**: dormant.

## See also

- [howto](package-builder/howto/): A how-to made runnable: its page and, beside it, its script, each line as typed after haicc with what it answers.
