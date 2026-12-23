# package/test

A package pre-released: its `full` composite run from its bundle, its report written into the package.

## Request

- **Form**: `package/test <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...]`.

## Input

- **package folder**: each package's repository copy, assembled and bundled by it first.
- **force**: run even when its report is current.
- **out**, **root**, **hosts**: as for `package/bundle`.

## Output

- **Its run**: `full` run from the bundle through `test/run-bag`, its report's form the run's.
- **Current or written**: a line a package; its report `current` when it names the bundle's content and passed, `written` otherwise, the package bundled again with it; a failure the run's answer message, its failure lines in it.
