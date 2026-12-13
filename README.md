# base-package-builder

The one-package tools: a package assembled, bundled and pre-released; its actions on bundles.

A package's `modules/` assembled from a root's modules and its
dispatcher written; its bundle written into a sources folder with its
manifest entry; and its pre-release, its `full` set run from its bundle
and the report that proves it written into the package. The base
package: every package a clone of it. Its program takes the tool's name
first; its actions, `bundle/validate`, `bundle/diff`, `bundle/compare`,
work on bundles; its module holds each as a function.

## Links

- [test](test/)
- [test-reports](test-reports/)
- [handlers](handlers/)
- [modules](modules/)

## Usage

```sh
bare base-package-builder.bundle bundle/run pre-release <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...]
bare base-package-builder.bundle bundle/run assemble <package folder> [--root=<folder>]
bare base-package-builder.bundle bundle/run bundle <package folder> [--out=<folder>] [--org=<org>] [--root=<folder>] [--hosts=<platform>,...]
bare base-package-builder.bundle bundle/validate <bundle> --root=<folder>
bare base-package-builder.bundle bundle/diff <org>/<package> --build=<folder> --release=<folder>
bare base-package-builder.bundle bundle/compare <bundle> <bundle>
```

The program, `bundle/run` (meanwhile `/run`): `--root=<folder>` the root
the packages are built from, its `package.json`'s workspaces and
platforms (`assemble.platforms`), its `node_modules`, its lockfile, its
`sources/` the default out; the current folder by default. `--hosts`:
the platforms a bundle's addons are resolved for, the root's by default.
`--org`: a bundle's organisation, the package's folder's by default. Each tool
prints one line of JSON a package; a missing or unknown tool name is
refused on stderr, exit 2. Its actions, `bundle/validate`, `bundle/diff`,
`bundle/compare` (`handlers/`): the one answer; with `HAICC_BUILD` set,
a standalone run, its `build` flag checked (`base-docs-package`,
"Handler mapping"). What each
does and answers: `base-package-builder`, its README.

## Package

- `run.js`: the program. It takes the tool's name, hands the rest of the
  arguments and the console to the module's function of that name
  (`preRelease`, `assemble`, `bundle`), and exits with
  what it returns.
- `main.js`: the dispatcher, the bundle's main, generated from the
  handler mapping. The program is `bundle/run`, meanwhile `/run`.
- `handlers/`: its handler mapping, the protocol `bundle`'s actions, a
  record each.
- **What it carries**: its module, `base-engineering-platform` that it
  imports, and the test modules, `mrepo-base-info` and
  `pkgm-base-check`, as every package carries them, for its tests; the
  principal of its module and of `pkgm-base-check`.
- **Two layers** (`base-package-builder`, "Builder and package"): the
  generic layer, which every package, a clone of this one, holds as it
  is here (`LICENSE`, `test/`'s pages, runner, sets and
  `test/generic/`, `test-reports/README.md`, the carried modules); and
  its specific layer, apart: `package.json`, this README, `run.js`,
  `handlers/`, its own tests in `test/specific/`.
- No mrepo side: an app is not linked into an mrepo.
