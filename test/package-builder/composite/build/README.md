# test/package-builder/composite/build/

The package as built: its bags that need no running mrepo and are proven stable; the default.

## Members

- **code-rules**: The package's code checked against the code rules.
- **documentation-pages**: The package's own pages, reached by their menus, checked against the README rules.
- **package-structure**: The package's structure tested: its files, its tests, what it provides, nothing ignored.
- **mrepo-folder**: The package's mrepo side as built: the integrity of its `mrepo/` folder.
- **modules-units**: The modules the package carries tested, each by its own unit tests.
- **dispatcher-units**: The package's dispatcher tested: the fixed `main.js` run on a stand-in package.
- **handlers-actions**: The builder's actions tested through its dispatcher.
- **pre-release-program**: The package's pre-release tested: a stand-in package pre-released through `package/test` and read back.
