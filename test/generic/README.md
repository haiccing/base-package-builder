# test/generic/

The generic tests, a folder each, the same in every package.

## Links

- [info](info/): The generic info test: the package's pages, reached by their menus, checked against the README rules.
- [code](code/): The generic code test: the package's code checked against the code rules.
- [mrepo](mrepo/): The generic mrepo test: the integrity of the package's mrepo side.
- [package](package/): The generic package test: the package checked against the structure every package has.
- [modules](modules/): The generic modules test: every module the package carries, tested by its own tests.
- [info-in-situ](info-in-situ/): The generic info test where the package is deployed: its pages in a running mrepo's info.
- [mrepo-in-situ](mrepo-in-situ/): The generic mrepo test where the package is deployed: the package as a running mrepo holds it.

## Tests

- **Never edited**: they are the builder's, the same in every package.
- **Their code**: each runs a test a carried module holds, `mrepo-base-info`'s or `pkgm-base-check`'s.
- **modules**: runs every carried module's own tests.
