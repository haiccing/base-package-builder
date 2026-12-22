# package/module-update

A package's modules brought up to their repositories, from sources.

## Request

- **Form**: `package/module-update <package folder> --modules=<folder>`.

## Input

- **package folder**: the package's repository copy.
- **modules**: the folder holding each module's repository in sources, `<org>/<module>`.

## Output

- **Differs or the same**: each platform module the package carries, one that differs replaced by its repository as it is.
