# package/bundle

A package written as a Bare bundle into a sources folder.

## Request

- **Form**: `package/bundle <package folder> [--out=<folder>] [--org=<org>] [--root=<folder>] [--hosts=<platform>,...]`.

## Input

- **package folder**: the package's repository copy, assembled.
- **out**: the sources folder written into, the root's `sources/` by default.
- **org**: the bundle's organisation, the package's folder's by default.
- **root**: as for `package/assemble`.
- **hosts**: the platforms its addons are resolved for, the root's by default.

## Output

- **Bundled**: `<org>/<package>.bundle`, packed from `include.js`, its main `main.js`, with its addons and its manifest entry.
