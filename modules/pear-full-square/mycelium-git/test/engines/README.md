# test/engines/

The tests of compatibility: the same writes give the same objects on every engine.

## Compatibility

- **One repository**: a repository written by one engine is the same repository for the other.

## Tests

- **native, isomorphic-git and p2p-git**: same writes, same oids and outcomes.
- **transfer and importLayer between every pair of engines**: a commit's objects transferred and its layer imported, from each engine into each other.
