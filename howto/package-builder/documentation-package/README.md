# documentation-package

A documentation package: pages only, the generic documentation of its family.

Pattern: documentation-package

A documentation package brings no structure and no code: its READMEs
are pages. It documents what does not depend on one implementation, for
its family (`base-docs-*`), and is read from the docs mrepo, which
documents it from the sources: no list names it there. A package or a
module documents only what is its own.

## Making it

In development, where the packages are built (`howto/`, "Written where"):

```sh
# cloned from a documentation package (the package how-to)
cp -a haiccing/base-docs-uri haiccing/<new>
# "docs": true in its package.json; its test of its own: none, a dummy that says why
$EDITOR haiccing/<new>/package.json haiccing/<new>/test/none/README.md
# its pages: the README the top, a folder a page where it grows, each reached by a menu
$EDITOR haiccing/<new>/README.md
# read from the docs mrepo: documented from the sources once it is
# released into them (tools/release.js), no list to change
# the check: its pre-release, its pages test reaching every page
tools/bare pear-full-square/base-package-builder/package-test.js haiccing/<new>
```

## Steps

The script, [steps.haicc](steps.haicc): each line as typed after `haicc`, what it answers under it; run with `howto/run`, shown here at info extraction.

## Notes

- **Its keywords** are its name, fully qualified: `haicc docs info/get
  haiccing/base-docs-uri`.
- **Documentation is written first**: final before its code.
- **Once built**: it says what was built; what is not built is the vision's.

## See also

- [package](../package/): A new package, built on a base, with the folders it owns.
