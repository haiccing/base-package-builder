# base-package-builder

The one-package tools: a package assembled, bundled, brought to its template and pre-released.

A package's `modules/` assembled from a root's modules and its
dispatcher written; its bundle written into a sources folder with its
manifest entry; its generic tests copied from its organisation's
template and pinned; and its pre-release, its `full` set run from its
bundle and the report that proves it written into the package. Its
program takes the tool's name first; its module,
`base-package-builder`, holds each tool as a function.

## Links

- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Usage

```sh
bare base-package-builder.bundle /run pre-release <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...]
bare base-package-builder.bundle /run assemble <package folder> [--root=<folder>]
bare base-package-builder.bundle /run bundle <package folder> [--out=<folder>] [--org=haiccing] [--root=<folder>] [--hosts=<platform>,...]
bare base-package-builder.bundle /run generic-tests <org>/<package>... [--root=<folder>] [--packages=<folder>]
```

`--root=<folder>`: the root the packages are built from, its
`package.json`'s workspaces, its `node_modules`, its lockfile, its
`sources/` the default out; the current folder by default. `--hosts`:
the platforms a bundle's addons are resolved for, every platform of the
release by default. Each prints one line of JSON a package; a missing or
unknown tool name is refused on stderr, exit 2. What each does and
answers: `base-package-builder`, its README.

## Package

- `run.js`: the program. It takes the tool's name, hands the rest of the
  arguments and the console to the module's function of that name
  (`preRelease`, `assemble`, `bundle`, `genericTests`), and exits with
  what it returns.
- `main.js`: the dispatcher, the bundle's main, generated. The program
  is its `/run` entry, named first so that no argument is taken for a
  test.
- **What it carries**: its module, `base-engineering-platform` that it
  imports, and the template's test modules, `mrepo-base-info` and
  `pkgm-base-check`, as every package carries them, for its tests.
- No mrepo side: an app is not linked into an mrepo.
