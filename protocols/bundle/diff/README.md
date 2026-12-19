# bundle/diff

A package's build against its release.

## Request

- **Form**: `bundle/diff <org>/<package> --build=<folder> --release=<folder>`.

## Input

- **package**: the package, `<org>/<package>`.
- **build**: the sources folder it was built into.
- **release**: the sources folder it was released into.

## Output

- **Same, differs, new or not built**: the package as built against its release, its test reports aside.
