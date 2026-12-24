# package/diff

A package against its release bundle, file by file.

## Request

- **Form**: `package/diff <package folder> --release=<folder>`.

## Input

- **package folder**: the package's repository copy.
- **release**: the sources folder it was released into, its bundle named by its organisation's manifest.

## Output

- **Same, differs or not released**: the package's files against its release bundle's, set aside what a bundle adds (the third-party code it reaches and their licences, its addons) and the test reports; a page's `## See also` compared with the release's as any other section.
