# package

A new package, built on a base, with the folders it owns.

Pattern: package

A new package names its base, the builder package or another package, declares the folders it owns, and takes its base folders by its update (`pear-full-square/base-package-builder`, "Packages and bases").

## Steps

**In development**: these steps act on the packages where they are built, not inside an install: an `sh` procedure, no `steps.haicc`; their check is the pre-release.

```sh
# its repository's LICENSE the builder package's
cmp haiccing/base-package-builder/LICENSE <org>/<new>/LICENSE
# its own files: package.json (name, description, base, owns, modules, principal; status active, pending [], signoff nulls), its README
$EDITOR <org>/<new>/package.json <org>/<new>/README.md
# its base folders taken from its base in sources
bare base-package-builder.bundle package/base-update <org>/<new> --base=<base's repository>
# its principal module, in its repository beside its LICENSE, a workspace of the root
$EDITOR pear-full-square/<module>/package.json pear-full-square/<module>/README.md pear-full-square/<module>/index.js package.json
# its own tests: test/specific/, a folder it owns, a folder a test (README, run.js, a *.test.js)
$EDITOR <org>/<new>/test/specific/README.md <org>/<new>/test/specific/<test>/README.md <org>/<new>/test/specific/<test>/run.js <org>/<new>/test/specific/<test>/<test>.test.js
# its mapping: handlers/mapping/, a folder it owns
$EDITOR <org>/<new>/handlers/mapping/mapping.json
# assembled: modules/, main.js, include.js and the menus
bare base-package-builder.bundle package/assemble <org>/<new>
# the check: its pre-release, built, its full set run, its report written
bare base-package-builder.bundle package/test <org>/<new>
```

## Notes

- **Its own test**: at least one, in `test/specific/`, named in no set: a package tests what it provides.
- **Its repositories**, the package's and its principal module's, are created by a person, each with its `LICENSE`.
- **The base folders never edited for itself**: a package-specific change goes into a folder it declares owned.
- **Fully qualified**: a package is named `<org>/<package>` everywhere, its organisation `haiccing` or a platform's (`base-docs-haicc`, "Platforms").
- **What it implements** (its patterns) each has a how-to of its own, here: follow those too.
