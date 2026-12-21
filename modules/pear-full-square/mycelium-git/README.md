# mycelium-git

Our git, speaking mycelium: the repository rules over a backend contract.

## Links

- [lib](lib/)
- [test](test/)

## Module

- **Reading**: it reads a repository by path from the branch root.
- **Writing**: it writes changes, plain merges and squashes under the rules.
- **The rules code**: it uses only the backend contract.
- **An adapter**: maps the contract onto one engine: native git, isomorphic-git, p2p-git.

## Tree

- **A path**: every path starts with a branch name, from the root: `/main/docs/a`, `/request/pending/default/r1.json`.
- **Above the branches**: the tree is made of their name segments, `/request` holding `pending`, `execute`, `done`.
- **A full branch name**: its commit's tree.
- **Unambiguous**: a name is never both a branch and a prefix.
- **Its walk**: it is read by path, folder by folder, with its own walk, `*` steps included.
- **A star example**: `/*/*/docs/a` finds `docs/a` in every two-segment branch.
- **openRepo**: `openRepo(backend)` gives `{ select(path), read(path), find(path), node(path), children(node), bytes(node) }`.
- **select**: `select(path)` gives `[path, node]` pairs.
- **A node**: `{ type: 'tree' | 'blob', oid }`, or `{ type: 'branches', prefix }` above the branches.
- **read**: `read(path)` gives the content of the one file at `path`, as bytes.
- **find**: `find(path)`, the same for a file that may not be there: `null` when nothing is at `path`.
- **find throws**: anything else that is not one file throws, as `read` does.
- **node, children, bytes**: the tree itself: `node(path)` the one node at a plain path, `null` when nothing is there.
- **children and bytes**: `children(node)` a node's children as `[name, node]` pairs, `null` for a file; `bytes(node)` a file's content.
- **pinned**: `pinned(backend, state)` gives the backend with its branches fixed to the commits in `state`, `{ branch: commit }`.
- **A recorded state**: so a repository at a recorded state, such as a unit's.
- **Stored names inside**: inside, paths are stored names and match exactly.
- **At the boundary**: where an external URI comes in, the URI is validated with `mycelium-uri`, then selected with `sameName` to find the stored names.
- **With a match**: `select(path, match)` and `read(path, match)` take it.

## Writing

- **writer**: `writer(backend)` gives `{ change, merge, squash }`.
- **Its paths**: inside the branch, stored names, valid when they come in.
- **change**: `change(branch)` gives `{ put(path, bytes), remove(path), commit(message, { author, time }) }`.
- **One checkpoint**: the puts and removes are committed as one checkpoint.
- **change throws**: a file over a folder or the other way round, a remove of something missing, or a missing branch throws.
- **Empty folders**: folders left empty disappear.
- **commitTree**: `commitTree(branch, tree, message, { author, time })`, a checkpoint replacing the branch's whole tree with one whose objects are here: a deployment, for example.
- **merge**: `merge(from, into, message, { author, time, fastForward })`, a plain merge commit, or nothing when `into` already holds `from`.
- **merge refuses**: disjoint layers are never merged, and conflicts throw.
- **fastForward**: lets `into` simply move to `from` when it can, for syncing an execution branch, never for `main`.
- **squash**: `squash(from, into, message, { author, time })`, one commit on `into` holding what `from` changed, its only parent `into`'s head.
- **squash history**: `from`'s own commits do not enter `into`'s history.
- **from left**: `from` is left as it is, as git's squash leaves it: removing it is its owner's.
- **squash nothing**: nothing when `into` already holds `from`, or when `from` changed nothing in the end.
- **squash tree**: where `into` has not moved since `from` left it, the commit takes `from`'s tree; else the two are merged, and conflicts throw.
- **squash layers**: disjoint layers are never squashed into each other.
- **createLayer**: `createLayer(name, message, { author, time })`, a new layer, an orphan branch whose first commit has an empty tree.
- **Layer segments**: its first segment must be a layer's: `main`, `packages`, `info`, `protocols`, `links` and `avro`, each on its own.
- **More segments**: or `request`, `haicc`, `runtime`, `xpath`, `pending`, `overlay`, `data` or `capability`, with more segments after it.
- **haicc and runtime**: `haicc` the management plane's, `haicc/inbox` and `haicc/outbox`; `runtime` the runtime plane's, `runtime/inbox` and `runtime/done`.
- **Derived**: `execute` and `publish` branches are derived, not layers.
- **advance**: `advance(name, commit)`, a branch set to a commit whose objects are here, forward only.
- **advance rules**: an existing branch moves only to a commit that holds its current one in its history; a new one must start with a reserved segment and be a leaf.
- **importLayer**: `importLayer(name, commit)`, a layer taken in from another repository, once its objects are here, `transfer`.
- **importLayer rules**: it is `advance`, under the layer rules for a new one.
- **createExecution**: `createExecution(target)`, `execute/<target>`, from the target's head.
- **deleteBranch**: `deleteBranch(name, into)`, only once merged, with its head in `into`'s history.
- **Permanent**: `main` and `pending/default` are permanent.
- **Branch or prefix**: a new name is never both a branch and a prefix: `data/sets` and `data/sets/more` can't both exist, nor `data` beside `data/sets`.
- **Compare and swap**: refs move only by compare-and-swap.
- **History grows**: history only grows, and a concurrent change fails instead of being overwritten.

## Between repositories

- **transfer**: `transfer(from, to, commit)` copies everything a commit reaches from one backend into another, whatever their engines.
- **Its result**: it resolves the number of objects copied.
- **Same oids**: objects are content-addressed, so each arrives under the same oid.
- **Skipped**: one the target already has is skipped, with what it reaches.

## Two stores

- **mixedBackend**: `mixedBackend({ atomic, local, isLocal })` is the backend contract over two backends.
- **Its stores**: a repository's atomic layers in one, a Corestore's Hyperdrive, its non-atomic layers in the other, git on disk, routed by the branch's layer.
- **isLocal**: `isLocal(name)`, the default routing: `request/*`, `execute/*`, `haicc/*`, `xpath/*` and `avro` on disk, every other layer atomic.
- **Branches**: branches live in their store and are listed together.
- **Objects**: objects are written to the disk side.
- **Whole history**: a commit or tree written there gets what it refers to first, so the disk side holds the whole history of what it has.
- **An atomic branch**: when it moves, its commit's objects are transferred into the atomic store first, the same ids, those there skipped.
- **Atomic whole**: so the atomic store holds its layers whole on its own.
- **Reads**: reads take an object from whichever side has it.
- **History and merges**: computed on the disk side.
- **Its contract**: it passes the contract suite, its `mixed` test.

## Bundles

- **writeBundle**: `writeBundle(backend, { branch: commit })` writes a bundle as bytes, in git's format: a header naming the refs, then a packfile of every object they reach.
- **A full bundle**: with no prerequisites, each object stored whole, without deltas.
- **Native git**: verifies, clones and fscks it.
- **readBundle**: `readBundle(backend, bytes)` reads a bundle's objects in as loose objects, and resolves `{ branches, objects }`.
- **Deltas**: it also takes the delta-compressed objects native git's bundles hold, against objects in the pack or already in the backend.
- **Refused**: a bundle whose checksum doesn't match, or whose prerequisites the backend lacks, is refused.
- **Everywhere**: both run on the backend contract, with pako for compression, so on every engine and on Bare, p2p-git included.

## Splitting

- **split**: `split(backend, commit, folder)` splits a folder out of a commit's history, as `git subtree split` does.
- **Its commits**: each commit whose folder changed becomes a commit of the folder alone, with the original author, committer and message.
- **Its result**: it resolves the split's head, or `null` if the folder never existed.
- **Every engine**: it runs on the backend contract, so on every engine.
- **Same as native**: it gives the same commits as native `git subtree split`, its `split` test, checked on this repository's own history too.

## Backend contract

- **Creating**: `init()`, a new bare repository with `main` as its default branch.
- **Reading branches**: `listBranches()` gives `[name, commit]` pairs.
- **Reading objects**: `readCommit(oid)` gives `{ tree, parents, message }`; `readTree(oid)` entries `{ name, mode, type, oid }`; `readBlob(oid)` bytes.
- **Raw objects**: `readObject(oid)` gives `{ type, object }`; `hasObject(oid)`; `writeObject(type, bytes)` gives an oid.
- **Writing objects**: `writeBlob(bytes)`, `writeTree(entries)`, `writeCommit({ tree, parents, message, author, time })` give an oid.
- **updateBranch**: `updateBranch(name, oid, expected)`, compare-and-swap, `null` meaning it must not exist.
- **deleteBranch**: `deleteBranch(name, expected)`, the same, and the folders the branch's name leaves empty go with it, as a listing of the branches walks what is there.
- **mergeBase**: `mergeBase(a, b)` gives an oid or `null`.
- **isAncestor**: `isAncestor(a, b)`, is `a` in `b`'s history, found from what the two have apart, not by walking all of `b`'s history.
- **mergeTrees**: `mergeTrees(ours, theirs)` gives `{ tree, conflicts }`.

## Adapters

- **One per engine**: each run against the same contract suite, `test/contract.js`.
- **nativeBackend**: `nativeBackend(gitdir)`, git's plumbing, the reference.
- **p2pgitBackend**: `p2pgitBackend(gitdir, { fs })`, p2p-git, the embedded engine.
- **p2p-git**: isomorphic-git stripped to plumbing: loose objects only, no working tree, pluggable fs, for Bare with bare-fs or Hyperdrive.
- **Shared adapter**: it keeps isomorphic-git's API, so it shares that adapter, `isoStyleBackend`.
- **On a Hyperdrive**: p2p-git, `pear-full-square/p2p-git`, brings its own Hyperdrive adapter, so a repository on a Hyperdrive is `p2pgitBackend('/', { fs: createFs(drive) })`.
- **createFs**: from `p2p-git/hyperdrive-fs`.
- **No p2p here**: opening the drive, its Corestore, its keys, is not this module's concern: mycelium knows nothing of p2p.
- **On a drive**: the contract suite runs on a drive too, its `hyperdrive` test, with Corestore and Hyperdrive as development dependencies, for that test only.
- **Git's order**: a tree's entries come in git's order on every engine, a folder's name compared as if it ended in `/`, as native git stores them.
- **Sorted**: the isomorphic-git-style adapter sorts them so, since isomorphic-git gives plain name order.
- **isogitBackend**: `isogitBackend(gitdir, { fs })`, isomorphic-git over a filesystem, node's by default.
- **For compatibility**: the same repository, read and written by an engine that also runs where native git does not.
- **No atomic swap**: it has no atomic compare-and-swap, so `updateBranch` compares, then writes.
- **Its merge**: it stores the merged tree only through a real merge, so `mergeTrees` leaves an unreferenced merge commit, which git's garbage collection removes.
- **Two things itself**: the isomorphic-git-style adapter does two things itself, which native git does and the engines do not.
- **Empty folders**: a deleted branch takes the folders it leaves empty under `refs/heads`, up to its first segment's folder, which stays.
- **Why the folders**: the engines leave them, and their listing of the branches walks every folder, so it slowed with every request done.
- **isAncestor walk**: `isAncestor` walks both histories together, the newest commit first, marking which of the two reaches a commit.
- **Its end**: it ends when one reaches the other or only commits both reach are left.
- **Why the walk**: the engines' own walk goes through the whole history of `b` whenever `a` is not in it, which is what a merge asks every time.
- **No merge base**: their merge base is not used for it: they give the first commit both reach, not the best one.

## Runtimes

- **Node and Bare**: both run on Node and on Bare.
- **On Bare**: the Node built-ins they use come from the `bare-node-*` aliases, which are dependencies of this package.
- **On Node**: Node ignores them, since its own built-ins come first.
- **Bare installed**: the Bare runtime itself is the environment, like Node and git: installed where the module runs, `npm install -g bare`, not with the module.
- **Commit messages**: a commit message always ends with a newline, as git's own commits do.
- **Same oids**: so the same writes give the same oids on every engine, its `engines` test.

## Tests

- **Run**: `brittle-bare test/*/*.test.js`, Bare installed.
- **What they check**: the contract suite on each engine and on the mixed backend, the cross-engine test, on a fixture repository, bare.
