# test/specific/

The one-package tools' own tests: its program, its handlers and its dispatcher, run on stand-in packages.

Named in no set: the dispatcher finds each folder here, a test in
`validate` and `full`.

## Links

- [pre-release](pre-release/): The package's own test: its program run as a process, a stand-in package pre-released, read back.
- [handlers](handlers/): The package's own test of its handler mapping: its three records run through its own dispatcher.
- [dispatcher](dispatcher/): The package's own test of its dispatcher: the fixed `main.js` run on a stand-in package, and its report's format.
