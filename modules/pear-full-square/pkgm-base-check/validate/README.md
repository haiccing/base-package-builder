# validate/

The tests every package carrying pkgm-base-check runs on itself.

## Tests

- **code.test.js**: the package's code against the code rules: each of the modules it carries, and its own entry points, run in a floating instance as `/test/code`.
- **mrepo.test.js**: the package's mrepo side: its structure, its protocols, what it carries, run in a floating instance as `/test/mrepo`.
- **package.test.js**: the package against the structure it is to have: its files, its sets, a folder for every test, and a test of its own for what it provides, run in a floating instance as `/test/package`.
- **mrepo-in-situ.test.js**: the package as a running mrepo holds it: linked, its bundle the one the manifest names, its layers there.
- **mrepo-in-situ's run**: through `runtime run`, as `/test/mrepo-in-situ`, which sets `MREPO`, `PACKAGE` and `SITU`, a file with the mrepo's state; skipped without them.
