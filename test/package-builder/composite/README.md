# test/package-builder/composite/

The builder's composites, a file each, a union of bags and tests by URI.

## Composites

- **build**: every bag but the two tests that need a running mrepo: the package as built; the default.
- **release**: `package-builder/documentation/info-in-situ` and `package-builder/mrepo/mrepo-in-situ`: the package as released into a running mrepo, skipped without one.
- **full**: every bag and test of `build` and `release`; the pre-release runs it.

## Form

- **A file**: `<name>.json`, `{ "description", "tests" }`, `tests` the URIs of its bags and tests.
- **Run by name**: a name the union of every package folder's composite of that name.
