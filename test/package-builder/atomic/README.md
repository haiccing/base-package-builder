# test/package-builder/atomic/

The builder's bags, a folder a subject, what is tested, a folder a test within it.

## Links

- [documentation](documentation/): The package's documentation tested: its pages where it is built and where it is deployed.
- [code](code/): The package's code tested against the code rules.
- [package](package/): The package's structure tested: its files, its tests, what it provides, nothing ignored.
- [modules](modules/): The modules the package carries tested, each by its own tests.
- [mrepo](mrepo/): The package's mrepo side tested: as built and as a running mrepo holds it.
- [dispatcher](dispatcher/): The package's dispatcher tested: the fixed `main.js` and its report.
- [handlers](handlers/): The builder's handler mapping tested through its dispatcher.
- [pre-release](pre-release/): The builder's program tested: a stand-in package pre-released and read back.

## Bags

- **A subject**: what its tests test, its page its glossary.
- **A test**: a folder, its `run.js`, its page and its `*.test.js`, or a carried module's test its `run.js` runs, `mrepo-base-info`'s or `pkgm-base-check`'s.
