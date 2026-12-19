# bundle/compare

Two bundles compared file by file.

## Request

- **Form**: `bundle/compare <bundle> <bundle>`.

## Input

- **bundles**: the first and the second bundle file.

## Output

- **Same or differs**: the second against the first, a line a file added, removed or changed, the test reports aside, as a bundle's content leaves them out.
- **Resolutions and addons**: whether they differ.
