# test/package-builder/

The builder's tests, every package's from its base: its bags and its composites.

## Links

- [atomic](atomic/): The builder's atomic bags, a folder each, its page and its tests, a record each.
- [composite](composite/): The builder's composite bags, a folder each, its page and the bags it runs by name.

## Tests

- **The base's**: brought whole into every package by its base update, never edited there.
- **Known issue**: the `handlers-actions` and `pre-release-program` bags test the builder's own mapping and program, and fail in a derived package.
- **Known issue**: `pkgm-base-check`'s `README.md` and `validate/README.md` name the old URIs, and its `validate/package.test.js` expects the former layout, so it fails here and no bag runs it, the packages not yet brought to this layout still doing so; until its removal.
