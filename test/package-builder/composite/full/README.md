# test/package-builder/composite/full/

Every bag of build and release, and the pages judged by an agent; the pre-release runs it.

## Members

- **build**: The package as built: its bags that need no running mrepo and are proven stable; the default.
- **release**: The package as released into a running mrepo, skipped without one.
- **documentation-rules**: The package's pages judged against the documentation rules, a page at a time; skipped without `claude`.
