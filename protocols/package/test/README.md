# package/test

A package pre-released: its tests run from its bundle, in full or what changed since its release, its report written.

## Request

- **Form**: `package/test <package folder>... [--out=<folder>] [--force] [--root=<folder>] [--hosts=<platform>,...] [--changed=<release folder>]`.

## Input

- **package folder**: each package's repository copy, assembled and bundled by it first.
- **force**: run even when its report is current.
- **changed**: run only what changed since the package's release in the sources folder given; all of it where it is not released there; a folder other than the one written to.
- **out**, **root**, **hosts**: as for `package/bundle`.

## Output

- **Passed or not**: ok when every package passed; not ok when a run did not pass or broke off.
- **Its run**: `full` run from the bundle through `test/run-bag`, its report's form the run's.
- **Current or written**: a line a package; its report `current` when its full report names the bundle's content and passed, nothing run, `changed` given or not, `written` otherwise, the package bundled again with it; a failure the run's answer message, its failure lines in it.
- **A changed run**: run from the bundle through `test/run-changed`, its report in the sources folder written to, `reports/<org>/<package>/test-reports/changed/`, naming the bundle's content, never in the package, and its answer names what was left out.
