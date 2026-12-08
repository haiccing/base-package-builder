# test/

The one-package tools' tests: one of its own, `pre-release`, and the generic ones, a folder each.

## Links

- [pre-release](pre-release/)
- [info](info/)
- [code](code/)
- [mrepo](mrepo/)
- [package](package/)
- [modules](modules/)
- [info-in-situ](info-in-situ/)
- [mrepo-in-situ](mrepo-in-situ/)

## Sets

| set | tests |
|---|---|
| `validate` | `pre-release`, `info`, `code`, `mrepo`, `package` |
| `validate-in-situ` | `info-in-situ`, `mrepo-in-situ`: run in a running mrepo with `runtime run` |
| `full` | `pre-release`, `info`, `code`, `mrepo`, `package`, `modules` |
