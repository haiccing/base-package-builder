# test/mixed/

The tests of the mixed backend: its routing, its two stores, and the contract suite on it.

## Tests

- **isLocal**: the request layers, the haicc plane and its boxes and the execution branches on disk, the rest atomic.
- **mixed**: each branch in its store; an atomic branch complete in its own store; merges across.
- **mixed**: the contract suite, on the fixture split by layer, each of its tests named with `mixed` in front.
