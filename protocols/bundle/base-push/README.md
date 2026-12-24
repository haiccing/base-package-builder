# bundle/base-push

A push request of a package's changes to its direct base, from its bundle.

## Request

- **Form**: `bundle/base-push <bundle> --base=<folder>`.

## Input

- **bundle**: a release of the package.
- **base**: a copy of its direct base's repository.

## Output

- **Written**: the base folders the release carries, written into the base's copy, a line a file.
- **See also the base's**: a page's `## See also` in the base's copy kept as it is, a page new to it written without one.
- **Nothing committed**: the copy left written, its commit and push the caller's.
