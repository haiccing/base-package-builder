# test/

The package's tests, a folder each: the generic ones, every package's, and its own.

The generic tests and the sets are the generic layer's, the same in
every package; the tests of its own are the package's specific layer's,
in `specific/`, named in no set: the dispatcher finds them there.

## Links

- [generic](generic/)
- [specific](specific/)

## Sets

| set | tests |
|---|---|
| `validate` | `info`, `code`, `mrepo`, `package`, and every test in `specific/` but the in-situ ones |
| `validate-in-situ` | `info-in-situ`, `mrepo-in-situ`, and every test in `specific/` named `<name>-in-situ`: run in a running mrepo with `runtime run` |
| `full` | `validate`'s, and `modules` |
