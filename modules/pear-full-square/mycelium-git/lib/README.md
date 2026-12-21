# lib/

The parts of mycelium-git, a file each, imported by its `index.js`.

## Parts

- **bundle.js**: bundles, a repository's branches packed into one file, on the backend contract, so on every engine.
- **isogit.js**: isomorphic-git backend, the backend contract on isomorphic-git, over a filesystem, node's fs by default.
- **mixed.js**: one repository over two stores, its atomic and replicated layers in one backend, the Corestore's, its non-atomic layers in another, git on disk.
- **mixed.js routing**: routed by the branch's layer, isLocal.
- **native.js**: native git backend, the reference.
- **p2pgit.js**: p2p-git backend, the backend contract on p2p-git, the embedded engine.
- **p2pgit.js engine**: isomorphic-git stripped to plumbing: loose objects only, no working tree, pluggable fs, for Bare with bare-fs or Hyperdrive.
- **repo.js**: a repository as one tree, read by path, folder by folder.
- **split.js**: splitting a folder out of a branch's history, as git subtree split does, on the backend contract, so on every engine.
- **split.js commits**: each commit whose folder changed becomes a commit of the folder alone, with the original author, committer and message.
- **transfer.js**: copying objects between repositories, everything a commit reaches, from one backend into another, whatever their engines.
- **write.js**: writing under the rules, a change a set of puts and removes on one branch, committed as one checkpoint.
- **write.js merges**: a merge is a plain merge, a squash one commit holding what a branch changed.
- **write.js branches**: branches are created and deleted only as the rules allow.
