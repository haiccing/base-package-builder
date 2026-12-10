# test/

The one-package tools' tests: two of its own, `pre-release` and `handlers`, and the generic ones, a folder each.

## Links

- [pre-release](pre-release/)
- [handlers](handlers/)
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
| `validate` | `pre-release`, `handlers`, `info`, `code`, `mrepo`, `package` |
| `validate-in-situ` | `info-in-situ`, `mrepo-in-situ`: run in a running mrepo with `runtime run` |
| `full` | `pre-release`, `handlers`, `info`, `code`, `mrepo`, `package`, `modules` |
