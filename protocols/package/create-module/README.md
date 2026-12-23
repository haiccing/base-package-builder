# package/create-module

A module set up in a package: its structure in the package's `modules/`, the package naming it.

## Request

- **Form**: `package/create-module <package folder> <org>/<module> [--principal]`.

## Input

- **package folder**: the package's repository copy.
- **org/module**: the module's name, its repository's.
- **principal**: the package named as the module's principal.

## Output

- **Set up**: in `modules/<org>/<module>/`, its `package.json`, `README.md`, `index.js`, `test/` and `LICENSE`, a copy of the package's; the package's `package.json` naming it in `modules`, and in `principal` with `--principal`.
- **Idempotent**: what is there is kept and said, only what is missing added; a second run adds nothing.
- **Not its own**: the module's repository, created by a person.
- **Known issue**: `package/assemble` takes the modules from the root, so the new module is carried only where the root holds the package's copy.
