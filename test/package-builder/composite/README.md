# test/package-builder/composite/

The builder's composite bags, a folder each, its page and the bags it runs by name.

## Links

- [build](build/): The package as built: its bags that need no running mrepo and are proven stable; the default.
- [documentation](documentation/): The package's documentation: its own pages and its info as an mrepo presents it.
- [full](full/): Every bag of build and release, and the pages judged by an agent; the pre-release runs it.
- [mrepo](mrepo/): The package's mrepo side: its folder as built and the running mrepo holding it.
- [release](release/): The package as released into a running mrepo, skipped without one.

## Form

- **A folder**: its page and `members.json`, `{ "bags" }`, the names of the bags it runs.
- **Run by name**: every bag of each name, across the families, down to the atomic ones, each test once.
