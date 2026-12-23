# validate/

The tests every package carrying pkgm-base-check runs on itself.

## Tests

- **code.test.js**: the package's code against the code rules: each of the modules it carries, and its own entry points, run in a floating instance as `package-builder/code/code`.
- **mrepo.test.js**: the package's mrepo side: its structure, its protocols, what it carries, run in a floating instance as `package-builder/mrepo/mrepo`.
- **package.test.js**: the package against the structure it is to have: its files, its bags and composites, its pages, a folder for every test, and a test of its own for what it provides, run in a floating instance as `package-builder/package/package`.
- **ignored.test.js**: no file in the package that git ignores, `modules/node_modules/` allowed where a `.gitignore` ignores it, run as `package-builder/package/ignored`, its folder `HAICC_REPORT_FOLDER` from a bundle, skipped from a bundle not told and outside a git tree.
- **mrepo-in-situ.test.js**: the package as a running mrepo holds it: linked, its bundle the one the manifest names, its layers there.
- **mrepo-in-situ's run**: through `runtime run`, as `package-builder/mrepo/mrepo-in-situ` in `release`, which sets `MREPO`, `PACKAGE` and `SITU`, a file with the mrepo's state; skipped without them.
