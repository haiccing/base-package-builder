# test/package-builder/atomic/

The builder's atomic bags, a folder each, its page and its tests, a record each.

## Links

- [code-rules](code-rules/): The package's code checked against the code rules.
- [dispatcher-units](dispatcher-units/): The package's dispatcher tested: the fixed `main.js` run on a stand-in package.
- [documentation-info](documentation-info/): The package's info as a running mrepo presents it, extracted, checked against the rules.
- [documentation-pages](documentation-pages/): The package's own pages, reached by their menus, checked against the README rules.
- [documentation-rules](documentation-rules/): The package's pages judged against the documentation rules, a call a page.
- [handlers-actions](handlers-actions/): The builder's actions tested through its dispatcher.
- [modules-units](modules-units/): The modules the package carries tested, each by its own unit tests.
- [mrepo-folder](mrepo-folder/): The package's mrepo side as built: the integrity of its `mrepo/` folder.
- [mrepo-instance](mrepo-instance/): The package as a running mrepo holds it: linked, its bundle and its layers there.
- [package-structure](package-structure/): The package's structure tested: its files, its tests, what it provides, nothing ignored.
- [pre-release-program](pre-release-program/): The package's pre-release tested: a stand-in package pre-released through `package/test` and read back.
- [see-also-rules](see-also-rules/): The package's See also links judged, a call a page, by an agent other than the one that placed them.

## Bags

- **An atomic bag**: a folder, its page its glossary, a record a test, `<test>.json`.
- **Its examples**: an agent's test's, in `examples/`, no README, so no page, linked nowhere.
- **A local test's file**: beside its record, run by `script`, or a carried module's, `base-package-builder-test`'s, `mrepo-base-info`'s or `pkgm-base-check`'s.
