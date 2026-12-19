# bundle/validate

A bundle checked against the root it was built from.

## Request

- **Form**: `bundle/validate <bundle> --root=<folder>`.

## Input

- **bundle**: the bundle file.
- **root**: the root it was built from, its workspaces and its `node_modules/`.

## Output

- **Valid or not valid**: the bundle against the root, a line a difference: its modules, its third-party files, their licences.
