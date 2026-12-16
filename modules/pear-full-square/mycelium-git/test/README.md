# test/

The tests of mycelium-git, a section per file, each test by its name. Each file's scratch folders (`contract.js`'s `scratch`) removed after its tests, in a hook declared last: a run leaves nothing in the temporary folder.

## `bundle.test.js`

Bundles against native git: ours verify and clone with native git, and native bundles (with delta-compressed objects) read into every engine; ours read back by our own reader, object for object (pako's deflate and inflate).

- writeBundle: native git verifies, clones and fscks it, on every engine
- readBundle: a native bundle with deltas, into every engine
- readBundle: a corrupted bundle and missing prerequisites are refused
- writeBundle and readBundle: deflate and inflate round trip, every object as it was, on every engine

## `contract.js`

Shared by the tests, not a test itself. The scratch folders (`scratch`, `removeScratch`). The contract suite: the same tests, run against every backend (by `native.test.js`, `isogit.test.js`, `p2pgit.test.js`, `hyperdrive.test.js`, and p2p-mrepo's `contract.test.js`), each named with its engine:

- above the branches: name segments
- into a branch
- the tree itself: a node, its children, a file's content
- find: a file that may not be there
- read
- select: exact by default, by a match given; the root; nothing below a file
- pinned: a repository at a recorded state
- change: put and remove, one commit
- a tree's entries come in git's order
- change: emptied folders disappear
- change: conflicts and missing paths throw
- change: a concurrent change fails, nothing is overwritten
- merge: plain merge commit, nothing to do when merged
- merge: fast-forward only when asked
- merge: disjoint layers are never merged
- createLayer: orphans under layer segments, leaves only
- createLayer: the runtime plane's layers, runtime/inbox and runtime/done; runtime alone refused
- createExecution and deleteBranch: only once merged
- a deleted branch takes the folders it leaves empty
- commitTree: a checkpoint replacing the whole tree
- init: a new, empty, bare repository
- raw objects: read, write, has
- importLayer: new under the layer rules, existing only forward
- merge: conflicts throw
- isAncestor: which history holds which (a second apart)
- isAncestor: which history holds which (all in one second)
- squash: one commit on the target, the branch left as it is

## `engines.test.js`

Compatibility: the same writes give the same objects on every engine, so a repository written by one is the same repository for the other.

- native, isomorphic-git and p2p-git: same writes, same oids and outcomes
- transfer and importLayer between every pair of engines

## `fixture.sh`

Shared by the tests, not a test itself. Build the test repository: fixed authors and dates, so its oids are stable.

## `hyperdrive.test.js`

The contract suite on p2p-git with a Hyperdrive as its filesystem, through p2p-git's own adapter (hyperdrive-fs.js): the fixture copied into a drive (on a Corestore of its own), then the same tests as on every other engine.

- its stores closed

## `isogit.test.js`

The contract suite (`contract.js`) on isomorphic-git.

## `mixed.test.js`

- isLocal: the request layers, the haicc plane and its boxes and the execution branches on disk, the rest atomic
- mixed: each branch in its store; an atomic branch complete in its own store; merges across

## `native.test.js`

The contract suite (`contract.js`) on native git.

## `p2pgit.test.js`

The contract suite (`contract.js`) on p2p-git.

## `split.test.js`

split against native git subtree split, the reference, on a history with a folder changed on both sides of a merge and commits that don't touch it.

- split: the same commits as git subtree split, on every engine
