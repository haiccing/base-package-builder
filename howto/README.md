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
- **Known issue**: `app`, `commission`, `component`, `documentation-package`, `hooks`, `protocol-package`, `types`, `unpack` and `variants` name tests in the layout before `test/<family>/atomic/<bag>/`.
- **Known issue**: `continuation-script` has `crud/create` making a node with a `kind`, which crud no longer does.
- **Known issue**: `hooks` expects, in its `steps.haicc`, a refusal because a protocol is not active, which nothing gates on.
- **Known issue**: `platform` is superseded, its steps the old build's.
- **Known issue**: `protocol-package` makes the module by hand, where `package/create-module` now does, and still has jump links.
- **Known issue**: `schemas` says packages still carry `schemas/`, which none beside it does.
- **Known issue**: `unpack` holds a copied source that is out of date.
- **Known issue**: `variants` does not list all of the runtime package's variants.
- **Known issue**: `howto` does not say rightly where a new how-to goes.
- **Known issue**: `handler-mapping` names a pattern that is not among those `internal/patterns/` knows.
- **Known issue**: "Written where" names `tools/release.js` and `tools/bare`, which are gone.
- **Known issue**: `mrepo/README.md` gives a how-to's key as `<org>/<package>/howto/<name>`, without the package's folder below `howto/`.

## See also

- [howto](package-builder/howto/): A how-to made runnable: its page and, beside it, its script, each line as typed after haicc with what it answers.
