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
# its principal module, set up in it, its repository created by a person
bare base-package-builder.bundle package/create-module <org>/<new> pear-full-square/<module> --principal
# its own tests: test/<family>/, a folder it owns, a bag a folder, its page and a record a test, its composite bags
$EDITOR <org>/<new>/test/<family>/README.md <org>/<new>/test/<family>/atomic/README.md <org>/<new>/test/<family>/composite/README.md <org>/<new>/test/<family>/atomic/<bag>/README.md <org>/<new>/test/<family>/atomic/<bag>/<test>.json <org>/<new>/test/<family>/atomic/<bag>/<test>.test.js <org>/<new>/test/<family>/composite/build/README.md <org>/<new>/test/<family>/composite/build/members.json
# its actions: protocols/<protocol>/, a folder it owns, each action's folder its page and its record; the mapping generated at assembly
$EDITOR <org>/<new>/protocols/<protocol>/<action>/README.md <org>/<new>/protocols/<protocol>/<action>/action.json
# assembled: modules/, main.js, include.js, the mapping, test/bags.json and the menus
bare base-package-builder.bundle package/assemble <org>/<new>
# the check: its pre-release, built, full run, its report written
bare base-package-builder.bundle package/test <org>/<new>
```

## Notes

- **Its own tests**: in `test/<family>/`, its repository's name without `base-`, its bags named in its own `build`, and in `release` where one needs a running mrepo, skipped without one, the base's `full` reaching them by name: a package tests what it provides.
- **Its repositories**, the package's and its principal module's, are created by a person, each with its `LICENSE`.
- **The base folders never edited for itself**: a package-specific change goes into a folder it declares owned.
- **Fully qualified**: a package is named `<org>/<package>` everywhere, its organisation `haiccing` or a platform's (`base-docs-haicc`, "Platforms").
- **What it implements** (its patterns) each has a how-to of its own, here: follow those too.
