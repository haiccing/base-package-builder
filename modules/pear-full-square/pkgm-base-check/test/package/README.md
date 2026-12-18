# test/package/

The tests of `package.test.js`: the checks of a package's own structure and tests, on packages written for it.

## Tests

- **a package well formed**: a folder for every test, a test of its own, whatever its name: none.
- **a test of its own that runs where the package is deployed, <name>-in-situ**: in the in-situ set, not the others.
- **it tests what it provides**: protocols, a program, hooks, a list, and no test of its own.
- **a package that unpacks itself (deploy.js)**: it provides deploy, a deployed test of its own asked for.
- **every test has its folder**: a generic test named in a set without one.
- **every package has a test of its own**: where nothing is specific, a dummy that says so.
- **the template itself**: no test of its own asked, its folder documenting one left alone.
- **a package that breaks each**: its files, its sets, a test that is not a unit.
- **full holds modules where modules are carried**: a `full` set without `modules`, where modules are carried, said.
- **its principal modules**: a list of those it carries, each the one package it is implemented for.
- **no pin asked**: package.json's template, an old one left alone or none, none.
- **both layouts**: split, the generic tests in test/generic/, its own in test/specific/ named in no set; mixed as before.
- **split**: a missing folder said where the layout puts it; a test of its own under a generic test's name refused.
