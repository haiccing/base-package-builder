# bundle/base-diff

A package's bundle against its base's repository, by the base folders.

## Request

- **Form**: `bundle/base-diff <bundle> --base=<folder>`.

## Input

- **bundle**: the package's bundle.
- **base**: a copy of its base's repository.

## Output

- **Same or differs**: the base folders the release carries, a line a file added, removed or changed.
- **See also apart**: a page's `## See also` not compared.
- **A merge may be in play**: each base folder the package's owned folder hides, where the two differ.
