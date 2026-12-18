# test/

The package's tests, a folder each: the generic tests every package has, and its own.

## Links

- [generic](generic/)
- [specific](specific/)

## Sets

- **validate**: `info`, `code`, `mrepo`, `package`, and every test in `specific/` but the in-situ ones.
- **validate-in-situ**: `info-in-situ`, `mrepo-in-situ`, and every `specific/` test named `<name>-in-situ`, run in a running mrepo.
- **full**: `validate`'s tests and `modules`.
- **Specific tests in no set**: the dispatcher finds each folder in `specific/`.
