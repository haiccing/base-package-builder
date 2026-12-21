# test/

The tests of mycelium-git, a folder each, its test and its README, on a fixture repository.

## Links

- [bundle](bundle/)
- [engines](engines/)
- [hyperdrive](hyperdrive/)
- [isogit](isogit/)
- [mixed](mixed/)
- [native](native/)
- [p2pgit](p2pgit/)
- [split](split/)

## Fixtures

- **fixture.sh**: shared by the tests, not a test itself, it builds the test repository.
- **Stable oids**: the fixture's authors and dates are fixed, so its oids are stable.
- **contract.js**: shared by the tests, not a test itself, it holds the scratch folders, `scratch` and `removeScratch`, and the contract suite.
- **Scratch removed**: each file's scratch folders are removed after its tests, in a hook declared last.
- **Nothing left**: a run leaves nothing in the temporary folder.
- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.

## Contract suite

- **Its runs**: the same tests, run against every backend by `native`, `isogit`, `p2pgit`, `hyperdrive`, `mixed`, and p2p-mrepo's `contract.test.js`.
- **Its names**: each test named with its engine in front.
- **above the branches**: name segments.
- **into a branch**: a path read into a branch.
- **the tree itself**: a node, its children, a file's content.
- **find**: a file that may not be there.
- **read**: the content of one file.
- **select**: exact by default, by a match given; the root; nothing below a file.
- **pinned**: a repository at a recorded state.
- **change**: put and remove, one commit.
- **a tree's entries come in git's order**: on every engine.
- **change**: emptied folders disappear.
- **change**: conflicts and missing paths throw.
- **change**: a concurrent change fails, nothing is overwritten.
- **merge**: plain merge commit, nothing to do when merged.
- **merge**: fast-forward only when asked.
- **merge**: disjoint layers are never merged.
- **createLayer**: orphans under layer segments, leaves only.
- **createLayer**: the runtime plane's layers, runtime/inbox and runtime/done; runtime alone refused.
- **createExecution and deleteBranch**: only once merged.
- **a deleted branch takes the folders it leaves empty**: its emptied folders gone with it.
- **commitTree**: a checkpoint replacing the whole tree.
- **init**: a new, empty, bare repository.
- **raw objects**: read, write, has.
- **importLayer**: new under the layer rules, existing only forward.
- **merge**: conflicts throw.
- **isAncestor**: which history holds which (a second apart).
- **isAncestor**: which history holds which (all in one second).
- **squash**: one commit on the target, the branch left as it is.
